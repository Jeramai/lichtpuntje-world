import { useEffect, useState } from "react";
import type { LanguageCode } from "../../shared/languages";
import { ArticleView } from "../article/ArticleView";
import type { SavedWord, StoredArticle } from "../db";
import { useStrings } from "../i18n";
import { storedFrom } from "../library/library-api";
import { SIGN_IN_PATH } from "../onboarding/SignIn";
import type { Navigate } from "../router";
import { Screen } from "../Screen";
import { Spark } from "../Spark";
import { fetchVisitorArticle } from "./visitor-api";

const NO_WORDS = new Map<string, SavedWord>();

type Props = { id: string; language: LanguageCode; startLabel: string; navigate: Navigate };

export function VisitorArticle({ id, language, startLabel, navigate }: Props) {
  const t = useStrings(language);
  const [article, setArticle] = useState<StoredArticle | "missing">();
  const start = () => navigate(SIGN_IN_PATH);

  useEffect(() => {
    void fetchVisitorArticle(id)
      .then((copy) => setArticle(copy ? storedFrom(copy) : "missing"))
      .catch(() => setArticle("missing"));
  }, [id]);

  if (article === "missing") {
    return (
      <Screen title={t.failedTitle} action={{ label: t.home, onClick: () => navigate("/") }}>
        {null}
      </Screen>
    );
  }
  if (!article) return null;

  return (
    <main className="screen reading">
      <div className="bar">
        <button type="button" className="brand" onClick={() => navigate("/")}>
          <Spark />
          Lichtpuntje
        </button>
        <span>{t.topics[article.topic]}</span>
      </div>
      <ArticleView article={article} t={t} words={NO_WORDS} onSave={start} onRemove={start} onLookup={() => undefined} />
      <div className="actions">
        <button type="button" className="pill fill" onClick={start}>
          {startLabel}
        </button>
      </div>
    </main>
  );
}
