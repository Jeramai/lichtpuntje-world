import { createServerAdmin } from "@aws-amplifygen3/auth-js/server";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import { fromNodeProviderChain } from "@aws-sdk/credential-providers";
import type { Env } from "./env";

export const asUser = (env: Env, jwt: string) =>
  createClient(env.AMPLIFY_BACKEND_URL, env.AMPLIFY_BACKEND_PUBLISHABLE_KEY, { webTokenProvider: () => jwt });

export type UserClient = ReturnType<typeof asUser>;

// The anon role: row level security shows it listed articles and their word help only.
export const asVisitor = (env: Env) => createClient(env.AMPLIFY_BACKEND_URL, env.AMPLIFY_BACKEND_PUBLISHABLE_KEY);

// Signs as the environment's role, so it bypasses row level security: server code only.
export const asServer = (env: Env) => createClient(env.AMPLIFY_BACKEND_URL, { awsCredentialsProvider: fromNodeProviderChain() });

export const asAdmin = (env: Env) =>
  createServerAdmin({ baseUrl: `${env.AMPLIFY_BACKEND_URL}/auth`, awsCredentialsProvider: fromNodeProviderChain() });
