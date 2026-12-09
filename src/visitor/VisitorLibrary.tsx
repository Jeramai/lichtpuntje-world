import { useEffect, useState } from "react";
import type { NewestEntry } from "../../shared/article";
import type { LanguageCode } from "../../shared/languages";
import { useStrings } from "../i18n";
import { cameFromApp, type Navigate } from "../router";
import { Screen } from "../Screen";
import { NewestList } from "./NewestList";
import { fetchNewest } from "./visitor-api";

const LIBRARY_SIZE = 60;

type Props = { language: LanguageCode; startLabel: string; onStart: () => void; navigate: Navigate };

export function VisitorLibrary({ language, startLabel, onStart, navigate }: Props) {
  const t = useStrings(language);
  const [entries, setEntries] = useState<NewestEntry[] | "failed">();
  const back = () => (cameFromApp() ? window.history.back() : navigate("/", { replace: true }));

  useEffect(() => {
    void fetchNewest(LIBRARY_SIZE)
      .then(setEntries)
      .catch(() => setEntries("failed"));
  }, []);

  return (
    <Screen title={t.libraryTitle} back={{ label: t.back, onClick: back }} action={{ label: startLabel, onClick: onStart }}>
      {entries === "failed" && <p className="hint">{t.libraryFailed}</p>}
      {Array.isArray(entries) && <NewestList entries={entries} t={t} navigate={navigate} />}
    </Screen>
  );
}
