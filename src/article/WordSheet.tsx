import type { GlossaryEntry } from "../../shared/article";
import type { TargetLanguage } from "../../shared/languages";
import type { useStrings } from "../i18n";
import { Lemma } from "../Lemma";
import { kindName } from "../word-kinds";

type Props = {
  target: TargetLanguage;
  word: string;
  entry?: GlossaryEntry;
  saved: boolean;
  t: ReturnType<typeof useStrings>;
  onToggleSave: () => void;
  onClose: () => void;
};

export function WordSheet({ target, word, entry, saved, t, onToggleSave, onClose }: Props) {
  const kind = kindName(target, entry?.kind);
  return (
    <dialog open className="sheet" aria-label={entry?.lemma ?? word}>
      <div className="sheet-word" lang={target}>
        {entry ? <Lemma lemma={entry.lemma} article={entry.article} /> : word}
      </div>
      {kind && (
        <div className="word-kind" lang={target}>
          {kind}
        </div>
      )}
      <div className="sheet-translation">{entry?.translation ?? "…"}</div>
      {entry?.meaning && (
        <p className="sheet-meaning" lang={target}>
          {entry.meaning}
        </p>
      )}
      <div className="sheet-actions">
        <button type="button" className={saved ? "pill" : "pill fill"} onClick={onToggleSave} disabled={!entry}>
          {saved ? t.saved : t.save}
        </button>
        <button type="button" className="pill" onClick={onClose}>
          {t.close}
        </button>
      </div>
    </dialog>
  );
}
