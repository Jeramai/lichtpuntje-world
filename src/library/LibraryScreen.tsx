import { useEffect, useState } from "react";
import type { ShelfEntry } from "../../shared/article";
import { useStrings } from "../i18n";
import { fetchShelf } from "./library-api";
import { cameFromApp, type Navigate } from "../router";
import { Screen } from "../Screen";
import { appLanguage, type Profile } from "../session";

export function LibraryScreen({ profile, navigate }: { profile: Profile; navigate: Navigate }) {
  const t = useStrings(appLanguage(profile));
  const [entries, setEntries] = useState<ShelfEntry[] | "failed">();
  const back = () => (cameFromApp() ? window.history.back() : navigate("/", { replace: true }));

  useEffect(() => {
    void fetchShelf(profile.target, profile.level)
      .then(setEntries)
      .catch(() => setEntries("failed"));
  }, [profile.target, profile.level]);

  return (
    <Screen title={t.libraryTitle} back={{ label: t.back, onClick: back }} progress={t.levels[profile.level]}>
      {entries === "failed" && <p className="hint">{t.libraryFailed}</p>}
      {entries?.length === 0 && <p className="hint">{t.libraryEmpty}</p>}
      {Array.isArray(entries) && entries.length > 0 && (
        <ul className="shelf">
          {entries.map((entry) => (
            <li key={entry.id}>
              <button type="button" className={entry.read ? "entry read" : "entry"} onClick={() => navigate(`/article/${entry.id}`)}>
                <span className="entry-text" lang={profile.target}>
                  <span className="entry-topic">{t.topics[entry.topic]}</span>
                  <span className="entry-title">{entry.title}</span>
                  <span className="entry-teaser">{entry.teaser}</span>
                </span>
                {entry.image && <img src={entry.image.url} alt="" loading="lazy" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Screen>
  );
}
