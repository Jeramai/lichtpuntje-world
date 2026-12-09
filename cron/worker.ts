type CronEnv = { APP_URL: string; CRON_SECRET: string };
type Context = { waitUntil(promise: Promise<unknown>): void };

async function runReminders(env: CronEnv) {
  const res = await fetch(`${env.APP_URL}/api/cron/reminders`, {
    method: "POST",
    // Amplify's managed firewall blocks requests without a User-Agent.
    headers: { authorization: `Bearer ${env.CRON_SECRET}`, "user-agent": "lichtpuntje-world-cron" },
  });
  const body = await res.text();
  if (!res.ok) throw new Error(`reminders ${res.status}: ${body}`);
  console.log("reminders", body);
}

// Amplify Gen 3 has no scheduler, so this free Cloudflare cron calls the app every 15 minutes.
export default {
  scheduled(_controller: unknown, env: CronEnv, ctx: Context) {
    ctx.waitUntil(runReminders(env));
  },
};
