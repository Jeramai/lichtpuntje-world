import { Fragment } from "react";
import type { WordFacts } from "../shared/article";

export function Lemma({ lemma, article }: { lemma: string } & WordFacts) {
  const words = lemma.split(" ").map((word, i) => (
    <Fragment key={`${i}-${word}`}>
      {i > 0 && " "}
      <span className="lemma">{word}</span>
    </Fragment>
  ));
  if (!article || lemma.toLowerCase().startsWith(`${article} `)) return words;
  return (
    <>
      <span className="word-article">{article}</span> {words}
    </>
  );
}
