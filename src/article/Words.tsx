import type { GlossaryEntry } from "../../shared/article";
import { tokenize, wordKey } from "../../shared/tokenize";

type Props = {
  text: string;
  sentence: number;
  glossary: Map<string, GlossaryEntry>;
  saved: (lemma: string) => boolean;
  active?: string;
};

export function Words({ text, sentence, glossary, saved, active }: Props) {
  return tokenize(text).map((token, i) => {
    if (!token.word) return token.text;
    const key = wordKey(token.text);
    const lemma = glossary.get(key)?.lemma;
    const classes = ["w", lemma && saved(lemma) ? "saved" : "", active === `${sentence}:${i}` ? "on" : ""];
    return (
      <span key={`${i}-${token.text}`} className={classes.join(" ").trim()} data-w={key} data-s={sentence} data-i={i}>
        {token.text}
      </span>
    );
  });
}
