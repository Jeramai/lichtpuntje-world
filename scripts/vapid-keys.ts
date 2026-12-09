import { existsSync, writeFileSync } from "node:fs";

const target = ".dev.vars";
if (existsSync(target)) {
  console.error(`${target} exists; delete it first to rotate the keys.`);
  process.exit(1);
}

const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign"]);
const publicRaw = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
const { d } = await crypto.subtle.exportKey("jwk", pair.privateKey);
const publicKey = Buffer.from(publicRaw).toString("base64url");

writeFileSync(target, `VAPID_PUBLIC_KEY=${publicKey}\nVAPID_PRIVATE_KEY=${d}\n`, { mode: 0o600 });
console.log(`Wrote ${target}. Public key: ${publicKey}`);
