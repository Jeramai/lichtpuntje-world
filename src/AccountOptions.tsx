import { useState } from "react";
import { deleteAccount, signOut } from "./account";
import { Bin } from "./Bin";
import { Door } from "./Door";
import type { useStrings } from "./i18n";
import { Spark } from "./Spark";

type Deleting = "ask" | "busy" | "failed" | null;

export function AccountOptions({ t }: { t: ReturnType<typeof useStrings> }) {
  const [deleting, setDeleting] = useState<Deleting>(null);
  const busy = deleting === "busy";
  const confirmDelete = () => {
    setDeleting("busy");
    deleteAccount().catch(() => setDeleting("failed"));
  };
  return (
    <ul className="options account-options">
      <li>
        <button type="button" className="option" onClick={() => void signOut()}>
          <span className="option-label">{t.signOut}</span>
          <span className="mark">
            <Door />
          </span>
        </button>
      </li>
      <li>
        <button
          type="button"
          className="option danger"
          aria-expanded={deleting !== null}
          aria-controls="delete-confirm"
          disabled={busy}
          onClick={() => setDeleting(deleting ? null : "ask")}
        >
          <span className="option-label">{t.deleteAccount}</span>
          <span className="mark">
            <Bin />
          </span>
        </button>
        {deleting && (
          <div id="delete-confirm" className="delete-confirm">
            <p className="hint">{deleting === "failed" ? t.deleteFailed : t.deleteWarning}</p>
            <button type="button" className="pill fill" disabled={busy} aria-busy={busy} onClick={confirmDelete}>
              {busy && <Spark size={14} className="twinkle" />}
              {t.deleteConfirm}
            </button>
          </div>
        )}
      </li>
    </ul>
  );
}
