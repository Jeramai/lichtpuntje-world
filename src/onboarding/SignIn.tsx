import { useId, useState } from "react";
import { backend } from "../backend";
import { deviceLanguage, type SignInError, useStrings } from "../i18n";
import { Screen } from "../Screen";

type Mode = "signIn" | "signUp";

const KNOWN_ERRORS: Record<string, SignInError> = {
  INVALID_EMAIL_OR_PASSWORD: "wrongPassword",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "taken",
  PASSWORD_TOO_SHORT: "shortPassword",
};

function errorOf(error: { code?: string; status?: number }): SignInError {
  if (error.status === 0) return "offline";
  return KNOWN_ERRORS[error.code ?? ""] ?? "failed";
}

export function SignIn() {
  const t = useStrings(deviceLanguage());
  const emailId = useId();
  const passwordId = useId();
  const [mode, setMode] = useState<Mode>("signUp");
  const [typed, setTyped] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<SignInError | null>(null);

  const submit = async () => {
    setBusy(true);
    setFailure(null);
    const auth = backend().auth;
    const email = typed.trim();
    const { error } = mode === "signUp" ? await auth.signUp.email({ email, password }) : await auth.signIn.email({ email, password });
    setBusy(false);
    if (error) setFailure(errorOf(error));
  };

  const other: Mode = mode === "signUp" ? "signIn" : "signUp";

  return (
    <Screen
      title={["Licht", "puntje"]}
      action={{ label: t.signIn[mode], onClick: () => void submit(), disabled: busy || !typed.trim() || !password }}
    >
      {failure && <p className="hint">{t.signInErrors[failure]}</p>}
      <label className="field" htmlFor={emailId}>
        <span>{t.email}</span>
        <input id={emailId} type="email" autoComplete="email" value={typed} onChange={(e) => setTyped(e.target.value)} />
      </label>
      <label className="field" htmlFor={passwordId}>
        <span>{t.password}</span>
        <input
          id={passwordId}
          type="password"
          autoComplete={mode === "signUp" ? "new-password" : "current-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      <button type="button" className="bare" onClick={() => setMode(other)}>
        {t.signInSwitch[other]}
      </button>
    </Screen>
  );
}
