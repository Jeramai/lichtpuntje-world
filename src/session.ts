import type { AppProfile } from "../shared/profile";
import { backend } from "./backend";

export type Profile = AppProfile;

// The screens and the word help both use the reader's own language.
export const appLanguage = (profile: Profile) => profile.native;

const PROFILE_KEY = "lichtpuntje.profile";

export async function accessToken(fresh = false) {
  const auth = backend().auth;
  if (fresh) return (await auth.token()).data?.token ?? null;
  return (await auth.getSession()).data.session?.access_token ?? null;
}

// The session cookie cannot be read here, so the last known answer is kept for a start without a connection.
const SIGNED_IN_KEY = "lichtpuntje.signed-in";
function remember(signedIn: boolean) {
  if (signedIn) localStorage.setItem(SIGNED_IN_KEY, "1");
  else localStorage.removeItem(SIGNED_IN_KEY);
  return signedIn;
}

export async function hasSession() {
  const { data, error } = await backend().auth.getSession();
  if (error) return error.status === 0 && localStorage.getItem(SIGNED_IN_KEY) !== null;
  return remember(Boolean(data.session));
}

export function onSignedIn(listener: (signedIn: boolean) => void) {
  const store = backend().auth.$store;
  return store.subscribe(() => {
    const state = store.get();
    // An error means the session is unknown, for example offline, and not that the reader signed out.
    if (!state.isPending && !state.error) listener(remember(Boolean(state.data)));
  });
}

export function loadProfile(): Profile | null {
  const raw = localStorage.getItem(PROFILE_KEY);
  return raw ? (JSON.parse(raw) as Profile) : null;
}
export const saveProfile = (profile: Profile) => localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
