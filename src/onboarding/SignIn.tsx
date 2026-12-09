import { useId, useState } from "react";
import { backend } from "../backend";
import type { UiLanguage } from "../../shared/languages";
import { type SignInError, useStrings } from "../i18n";
import { Eye } from "../Eye";
import { Screen } from "../Screen";

type Mode = "signIn" | "signUp";

const KNOWN_ERRORS: Record<string, SignInError> = {
  INVALID_EMAIL_OR_PASSWORD: "wrongPassword",
  EMAIL_NOT_VERIFIED: "notVerified",
  PASSWORD_TOO_SHORT: "shortPassword",
};

function errorOf(error: { code?: string; status?: number }): SignInError {
  if (error.status === 0) return "offline";
  return KNOWN_ERRORS[error.code ?? ""] ?? "failed";
}

export const SIGN_IN_PATH = "/sign-in";

// The backend verifies the link but signs no one in, so the link lands on the sign-in form.
const callbackURL = () => `${location.origin}${SIGN_IN_PATH}?verified`;
const cameFromLink = () => new URLSearchParams(location.search).has("verified");

export function SignIn({ language }: { language: UiLanguage }) {
  const t = useStrings(language);
  const emailId = useId();
  const passwordId = useId();
  const [confirmed] = useState(cameFromLink);
  const [mode, setMode] = useState<Mode>(confirmed ? "signIn" : "signUp");
  const [typed, setTyped] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<SignInError | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const run = async (call: () => Promise<{ error: { code?: string; status?: number } | null }>) => {
    setBusy(true);
    setFailure(null);
    const { error } = await call();
    setBusy(false);
    return error;
  };

  const auth = () => backend().auth;
  const email = typed.trim();

  const submit = async () => {
    if (mode === "signUp") {
      const error = await run(() => auth().signUp.email({ email, password, callbackURL: callbackURL() }));
      if (error) setFailure(errorOf(error));
      else setSentTo(email);
      return;
    }
    const error = await run(() => auth().signIn.email({ email, password }));
    if (error?.code === "EMAIL_NOT_VERIFIED") setSentTo(email);
    else if (error) setFailure(errorOf(error));
  };

  if (sentTo) {
    return (
      <Verify
        t={t}
        email={sentTo}
        busy={busy}
        failure={failure}
        onDone={async () => {
          const error = await run(() => auth().signIn.email({ email: sentTo, password }));
          if (error) setFailure(errorOf(error));
        }}
        onResend={async () => {
          const error = await run(() => auth().resendVerificationEmail({ email: sentTo, callbackURL: callbackURL() }));
          if (error) setFailure(errorOf(error));
          return !error;
        }}
        onBack={() => {
          setFailure(null);
          setSentTo(null);
        }}
      />
    );
  }

  const other: Mode = mode === "signUp" ? "signIn" : "signUp";

  return (
    <Screen
      title={t.signInTitles[mode]}
      action={{ label: t.signIn[mode], onClick: () => void submit(), disabled: busy || !email || !password }}
    >
      {failure && <p className="hint">{t.signInErrors[failure]}</p>}
      {confirmed && !failure && <p className="hint">{t.verifyConfirmed}</p>}
      <div className="fields">
        <label className="field" htmlFor={emailId}>
          <span>{t.email}</span>
          <input id={emailId} type="email" autoComplete="email" value={typed} onChange={(e) => setTyped(e.target.value)} />
        </label>
        <div className="field">
          <label htmlFor={passwordId}>{t.password}</label>
          <div className="password-box">
            <input
              id={passwordId}
              type={showPassword ? "text" : "password"}
              autoComplete={mode === "signUp" ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="password-eye"
              aria-label={showPassword ? t.hidePassword : t.showPassword}
              aria-pressed={showPassword}
              aria-controls={passwordId}
              onClick={() => setShowPassword((shown) => !shown)}
            >
              <Eye crossed={showPassword} />
            </button>
          </div>
        </div>
      </div>
      <button type="button" className="bare text-link" onClick={() => setMode(other)}>
        {t.signInSwitch[other]}
      </button>
    </Screen>
  );
}

type VerifyProps = {
  t: ReturnType<typeof useStrings>;
  email: string;
  busy: boolean;
  failure: SignInError | null;
  onDone: () => Promise<void>;
  onResend: () => Promise<boolean>;
  onBack: () => void;
};

function Verify({ t, email, busy, failure, onDone, onResend, onBack }: VerifyProps) {
  const [resent, setResent] = useState(false);
  const resend = async () => setResent(await onResend());
  return (
    <Screen
      title={t.verifyTitle}
      back={{ label: t.back, onClick: onBack }}
      action={{ label: t.verifyDone, onClick: () => void onDone(), disabled: busy }}
    >
      <p>{resent ? t.verifyResent : t.verifySent(email)}</p>
      {failure && <p className="hint">{t.signInErrors[failure]}</p>}
      <button type="button" className="bare text-link" disabled={busy} onClick={() => void resend()}>
        {t.verifyResend}
      </button>
    </Screen>
  );
}
