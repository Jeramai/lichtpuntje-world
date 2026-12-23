import { NOUN_ARTICLES, type WritingProfile } from "../../shared/article";
import { cleanEntry, type RawEntry } from "../../shared/glossary-entry";
import { languageName, type TargetLanguage } from "../../shared/languages";
import { tokenize, wordKey } from "../../shared/tokenize";
import { generateJson, type Usage } from "../ai/gemini";
import { GRAMMAR } from "./grammar";
import type { WrittenArticle } from "./write";

const GLOSS_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODELS = ["gemini-3.1-flash-lite", "gemini-3.5-flash"];
// The gloss writes about 6000 tokens, which takes 14–16 s on a good day.
const GLOSS_TIMEOUT_MS = 45_000;
const MAX_GLOSS_ATTEMPTS = 2;
// The space is required, so "1.5 million" keeps its number.
const SENTENCE_NUMBER = /^\s*\d+[.)]\s+/;

const entrySchema = (target: TargetLanguage) => ({
  type: "object",
  properties: {
    form: { type: "string" },
    lemma: { type: "string", description: GRAMMAR[target].lemma },
    translation: { type: "string", description: "Short translation of the lemma in the sense of this text" },
    meaning: {
      type: "string",
      description:
        "Content words only: a short explanation of at most 12 easy words in the text's language; empty for articles, pronouns, prepositions, conjunctions, auxiliaries, numbers and names",
    },
    kind: { type: "string", enum: [...GRAMMAR[target].kinds], description: "Word type as used in this text" },
    article: {
      type: "string",
      enum: [...NOUN_ARTICLES[target], ""],
      description: `Nouns only: ${NOUN_ARTICLES[target].join(" or ")} for the lemma; empty for every other kind`,
    },
  },
  required: ["form", "lemma", "translation", "meaning", "kind", "article"],
});

const glossSchema = (target: TargetLanguage) => ({
  type: "object",
  properties: {
    titleTranslation: { type: "string" },
    translations: { type: "array", items: { type: "string" }, description: "One per numbered sentence, same order" },
    glossary: { type: "array", items: entrySchema(target), description: "One entry per listed word form, same order" },
  },
  required: ["titleTranslation", "translations", "glossary"],
});

const missingSchema = (target: TargetLanguage) => ({
  type: "object",
  properties: { glossary: { type: "array", items: entrySchema(target) } },
  required: ["glossary"],
});

type Gloss = { titleTranslation: string; translations: string[]; glossary: RawEntry[] };

function wordForms(texts: string[]) {
  return [
    ...new Set(
      texts
        .flatMap((t) => tokenize(t))
        .filter((t) => t.word)
        .map((t) => wordKey(t.text)),
    ),
  ];
}

function glossSystem(profile: WritingProfile) {
  return `You prepare a ${languageName(profile.target)} text for a learner whose native language is ${languageName(profile.native)}.
For each listed word form, give its dictionary form and a short ${languageName(profile.native)} translation of that dictionary form, in the sense it has in the text.
${GRAMMAR[profile.target].rules}
For content words (nouns, verbs, adjectives, adverbs) also give a short explanation in very simple ${languageName(profile.target)}, at most 12 words, as a learner's dictionary would. Leave it empty for small function words, numbers and names.`;
}

export async function glossArticle(apiKey: string, profile: WritingProfile, article: WrittenArticle) {
  const sentences = article.paragraphs.flat();
  const forms = wordForms([article.title, ...sentences]);
  const text = `Title: ${article.title}\n\n${sentences.map((s, i) => `${i + 1}. ${s}`).join("\n")}`;
  const usage: Usage[] = [];
  let first: { data: Gloss; usage: Usage } | undefined;
  for (let attempt = 0; attempt < MAX_GLOSS_ATTEMPTS && !first; attempt++) {
    const result = await generateJson<Gloss>({
      apiKey,
      model: GLOSS_MODEL,
      fallbackModels: FALLBACK_MODELS,
      system: `${glossSystem(profile)}
Also give a natural ${languageName(profile.native)} translation of the title and of every numbered sentence, in order: exactly ${sentences.length} translations.`,
      prompt: `${text}\n\nWord forms (${forms.length}):\n${forms.join("\n")}`,
      schema: glossSchema(profile.target),
      temperature: 0.2,
      timeoutMs: GLOSS_TIMEOUT_MS,
    });
    usage.push(result.usage);
    if (result.data.translations.length === sentences.length) first = result;
  }
  if (!first) throw new Error(`Gloss did not return ${sentences.length} sentence translations`);

  const glossary = new Map(first.data.glossary.map((g) => [wordKey(g.form), cleanEntry(g, profile.target)]));
  const missing = forms.filter((f) => !glossary.has(f));
  let second: { data: { glossary: RawEntry[] }; usage: Usage } | undefined;
  if (missing.length) {
    second = await generateJson<{ glossary: RawEntry[] }>({
      apiKey,
      model: GLOSS_MODEL,
      fallbackModels: FALLBACK_MODELS,
      system: glossSystem(profile),
      prompt: `${text}\n\nWord forms (${missing.length}):\n${missing.join("\n")}`,
      schema: missingSchema(profile.target),
      temperature: 0.2,
    }).catch((error: unknown) => {
      console.error("gloss gap stays", missing.length, error);
      return undefined;
    });
    if (second) usage.push(second.usage);
    for (const g of second?.data.glossary ?? []) glossary.set(wordKey(g.form), cleanEntry(g, profile.target));
  }

  return {
    data: {
      ...first.data,
      ...(missing.length > 0 && !second && { partial: true }),
      translations: first.data.translations.map((t) => t.replace(SENTENCE_NUMBER, "")),
      glossary: forms.flatMap((f) => glossary.get(f) ?? []),
    },
    usage,
  };
}
