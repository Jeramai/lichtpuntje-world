import type { WordFacts } from "../shared/article";

export function Lemma({ lemma, article }: { lemma: string } & WordFacts) {
  if (!article || lemma.toLocaleLowerCase("nl").startsWith(`${article} `)) return lemma;
  return (
    <>
      <span className="word-article">{article}</span> {lemma}
    </>
  );
}
