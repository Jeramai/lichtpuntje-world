import { useEffect, useState } from "react";
import { currentSubscription, pushSupport, sendTestPush, subscribe } from "./push";

export function PushTest() {
  const support = pushSupport();
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [log, setLog] = useState<string[]>([]);

  const write = (line: string) => setLog((lines) => [`${new Date().toLocaleTimeString()} ${line}`, ...lines]);

  useEffect(() => {
    currentSubscription().then(setSubscription, (e: unknown) => write(String(e)));
  }, []);

  const run = (task: () => Promise<void>) => () => task().catch((e: unknown) => write(`Error: ${String(e)}`));

  const onSubscribe = run(async () => {
    const sub = await subscribe();
    setSubscription(sub);
    write(`Subscribed via ${new URL(sub.endpoint).host}`);
  });

  const onSend = (delaySeconds: number) =>
    run(async () => {
      if (!subscription) return;
      const result = await sendTestPush(subscription, delaySeconds);
      write(`Push ${delaySeconds ? `in ${delaySeconds}s` : "now"}: ${result.status} ${JSON.stringify(result.body)}`);
    });

  return (
    <main className="screen">
      <div className="bar">
        <span className="brand">Lichtpuntje</span>
      </div>
      <h1 className="title">
        <span>Push</span>
        <span>test</span>
      </h1>

      {support === "needs-home-screen" && (
        <ol className="steps">
          <li>Tap the Share button in Safari.</li>
          <li>Tap "Add to Home Screen".</li>
          <li>Open Lichtpuntje from the Home Screen.</li>
        </ol>
      )}
      {support === "unsupported" && <p>This browser cannot receive push messages.</p>}

      {support === "ok" && !subscription && (
        <button type="button" className="pill fill" onClick={onSubscribe}>
          Allow notifications
        </button>
      )}
      {subscription && (
        <div className="actions">
          <button type="button" className="pill" onClick={onSend(0)}>
            Send now
          </button>
          <button type="button" className="pill" onClick={onSend(10)}>
            Send in 10 s
          </button>
        </div>
      )}

      {log.length > 0 && (
        <ul className="log">
          {log.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
    </main>
  );
}
