import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import type { GlossaryEntry } from "../../shared/article";
import type { SavedWord, StoredArticle } from "../db";
import type { useStrings } from "../i18n";
import type { CardWord } from "../practice/cards";
import { useSettledSelection } from "./useSettledSelection";
import { Words } from "./Words";
import { WordSheet } from "./WordSheet";

const TITLE = -1;

type Sheet =
  { kind: "word"; word: string; key: string; sentence: number; token: string } | { kind: "selection"; lines: string[]; hits: number[] };

type Props = {
  article: StoredArticle;
  t: ReturnType<typeof useStrings>;
  words: Map<string, SavedWord>;
  onSave: (word: Omit<SavedWord, "target">) => void;
  onRemove: (lemma: string) => void;
  onLookup: (word: CardWord) => void;
};

export function ArticleView({ article, t, words, onSave, onRemove, onLookup }: Props) {
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const root = useRef<HTMLElement>(null);
  const glossary = useMemo(() => new Map(article.glossary.map((g) => [g.form, g])), [article.glossary]);
  const sentences = useMemo(() => article.paragraphs.flat(), [article.paragraphs]);
  const isSaved = useCallback((lemma: string) => words.has(lemma), [words]);
  const sentenceOf = (n: number) => (n === TITLE ? article.title : (sentences[n]?.text ?? ""));
  const formsOf = ({ lemma, kind }: GlossaryEntry) =>
    article.glossary.filter((g) => g.lemma === lemma && g.kind === kind).map((g) => g.form);

  const tap = useEffectEvent((word: HTMLElement) => {
    const { w = "", s = "0", i = "0" } = word.dataset;
    const found = glossary.get(w);
    if (found) onLookup({ ...found, target: article.profile.target, sentence: sentenceOf(Number(s)), forms: formsOf(found) });
    setSheet({ kind: "word", word: word.textContent ?? w, key: w, sentence: Number(s), token: `${s}:${i}` });
  });

  // One document listener serves every word, so the words stay plain text that can be selected.
  useEffect(() => {
    const click = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!document.getSelection()?.isCollapsed) return;
      const word = target.closest<HTMLElement>(".w");
      if (word && root.current?.contains(word)) tap(word);
      else if (!word && !target.closest(".sheet")) setSheet(null);
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);

  const onSettled = useCallback(
    (range: Range) => {
      if (!root.current?.contains(range.commonAncestorContainer)) return;
      const hits = [...root.current.querySelectorAll<HTMLElement>("[data-sentence]")]
        .filter((el) => range.intersectsNode(el))
        .map((el) => Number(el.dataset.sentence));
      const lines = hits.map((hit) => (hit === TITLE ? article.titleTranslation : (sentences[hit]?.translation ?? ""))).filter(Boolean);
      if (lines.length) setSheet({ kind: "selection", lines, hits });
    },
    [article.titleTranslation, sentences],
  );
  const onSelectionChange = useCallback(() => setSheet((s) => (s?.kind === "selection" ? null : s)), []);
  useSettledSelection(onSettled, onSelectionChange);

  const entry = sheet?.kind === "word" ? glossary.get(sheet.key) : undefined;
  const lit = sheet?.kind === "selection" ? sheet.hits : [];
  const active = sheet?.kind === "word" ? sheet.token : undefined;
  const firstSentence = article.paragraphs.map((_, p) => article.paragraphs.slice(0, p).reduce((sum, para) => sum + para.length, 0));

  const toggleSave = () => {
    if (!entry || sheet?.kind !== "word") return;
    if (words.has(entry.lemma)) return onRemove(entry.lemma);
    onSave({
      lemma: entry.lemma,
      translation: entry.translation,
      meaning: entry.meaning,
      sentence: sentenceOf(sheet.sentence),
      articleId: article.id,
      savedAt: new Date().toISOString(),
      forms: formsOf(entry),
      kind: entry.kind,
      article: entry.article,
    });
  };

  return (
    <>
      <article ref={root} className="article" lang={article.profile.target}>
        {article.image && (
          <figure className="article-image">
            <img src={article.image.url} alt="" />
            <figcaption lang="en">
              {t.photo}:{" "}
              <a href={article.image.link} target="_blank" rel="noopener noreferrer">
                {article.image.credit}
              </a>
            </figcaption>
          </figure>
        )}
        <h1 className={lit.includes(TITLE) ? "on" : undefined} data-sentence={TITLE}>
          <Words text={article.title} sentence={TITLE} glossary={glossary} saved={isSaved} active={active} />
        </h1>
        {article.paragraphs.map((paragraph, p) => (
          <p key={`p${p}`}>
            {paragraph.map((sentence, i) => {
              const n = (firstSentence[p] ?? 0) + i;
              return (
                <span key={`s${n}`}>
                  <span className={lit.includes(n) ? "s on" : "s"} data-sentence={n}>
                    <Words text={sentence.text} sentence={n} glossary={glossary} saved={isSaved} active={active} />
                  </span>{" "}
                </span>
              );
            })}
          </p>
        ))}
        <p className="article-source" lang="en">
          {t.source}:{" "}
          <a href={article.source.url} target="_blank" rel="noopener noreferrer">
            {article.source.title}
          </a>
        </p>
      </article>
      {sheet?.kind === "word" && (
        <WordSheet
          target={article.profile.target}
          word={sheet.word}
          entry={entry}
          saved={Boolean(entry && words.has(entry.lemma))}
          t={t}
          onToggleSave={toggleSave}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet?.kind === "selection" && (
        <dialog open className="sheet" aria-label={t.translation}>
          {sheet.lines.map((line) => (
            <p key={line} className="sheet-sentence">
              {line}
            </p>
          ))}
        </dialog>
      )}
    </>
  );
}
