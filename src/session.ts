import { isOneOf } from "../shared/is-one-of";
import { UI_LANGUAGES, type UiLanguage } from "../shared/languages";
import type { AppProfile } from "../shared/profile";
import { backend } from "./backend";

export type Profile = AppProfile;

// Without a choice, screens use the language read, else the reader's own language, else English.
export function appLanguage(profile: Profile): UiLanguage {
  if (profile.ui) return profile.ui;
  if (isOneOf(UI_LANGUAGES, profile.target)) return profile.target;
  if (isOneOf(UI_LANGUAGES, profile.native)) return profile.native;
  return "en";
}

const PROFILE_KEY = "lichtpuntje.profile";

export async function accessToken(fresh = false) {
  const auth = backend().auth;
  if (fresh) return (await auth.token()).data?.token ?? null;
  return (await auth.getSession()).data.session?.access_token ?? null;
}

// An unreachable backend reads as signed in, so the installed app still opens offline.
export async function hasSession() {
  const { data, error } = await backend().auth.getSession();
  return Boolean(data.session) || error?.status === 0;
}

export function onSignedIn(listener: (signedIn: boolean) => void) {
  const store = backend().auth.$store;
  return store.subscribe(() => {
    const state = store.get();
    if (!state.isPending) listener(Boolean(state.data));
  });
}

export function loadProfile(): Profile | null {
  const raw = localStorage.getItem(PROFILE_KEY);
  return raw ? (JSON.parse(raw) as Profile) : null;
}
export const saveProfile = (profile: Profile) => localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
