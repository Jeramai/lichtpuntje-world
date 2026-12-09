import { makeBackup, readBackup } from "../shared/backup";
import { dayKey } from "../shared/streak";
import { mergeEverything, readEverything, type SavedWord, type StoredArticle } from "./db";
import type { StudyCard } from "./practice/study-card";
import { type Profile, saveProfile } from "./session";

export async function backupFile(profile: Profile) {
  const now = new Date();
  const text = makeBackup({ profile, ...(await readEverything()) }, now);
  return new File([text], `lichtpuntje-${dayKey(now)}.json`, { type: "application/json" });
}

export async function restoreBackup(file: File) {
  const backup = readBackup<StoredArticle, SavedWord, StudyCard>(await file.text());
  if (!backup) return false;
  await mergeEverything(backup);
  saveProfile(backup.profile);
  return true;
}

// Called straight from the tap: iOS refuses share() once the user activation is spent on an await.
export function shareFile(file: File) {
  if (navigator.canShare?.({ files: [file] })) {
    navigator.share({ files: [file] }).catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === "AbortError")) download(file);
    });
    return;
  }
  download(file);
}

function download(file: File) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
