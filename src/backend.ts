import { createClient } from "@aws-amplifygen3/backend-client-js";

let client: ReturnType<typeof createClient> | undefined;

export function backend() {
  if (!import.meta.env.AMPLIFY_BACKEND_URL) throw new Error("No backend URL: start the app with `aws amplifygen3 local run`.");
  client ??= createClient(import.meta.env.AMPLIFY_BACKEND_URL, import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY);
  return client;
}
