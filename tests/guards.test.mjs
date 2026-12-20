import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const root = new URL("../", import.meta.url);
const server = readFileSync(new URL("server.js", root), "utf8");
const readme = readFileSync(new URL("README.md", root), "utf8");

test("entry files exist", () => {
  for (const f of ["server.js", "package.json", "README.md", "LICENSE", ".env.example"]) {
    assert.ok(existsSync(new URL(f, root)), f);
  }
});

test("live calls require explicit opt-in plus full Twilio config", () => {
  assert.match(server, /ENABLE_LIVE_CALLS === 'true'/);
  for (const v of ["TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "TWILIO_PHONE_NUMBER", "PUBLIC_BASE_URL"]) {
    assert.ok(server.includes(`process.env.${v}`), v);
  }
  assert.match(server, /mode: 'demo'/);
});

test("health endpoint reports provider booleans, never secret values", () => {
  const health = server.split("\n").find((l) => l.includes("/api/health"));
  assert.ok(health);
  assert.match(health, /Boolean\(process\.env\./);
  assert.doesNotMatch(health, /res\.json\(\{[^}]*process\.env\.(TWILIO_AUTH_TOKEN|OPENAI_API_KEY)\s*[,}]/);
});

test("payload and speech input are capped", () => {
  assert.match(server, /express\.json\(\{ limit: '1mb' \}\)/);
  assert.match(server, /SpeechResult \|\| ''\)\.slice\(0, 500\)/);
});

test("write endpoints validate required fields with 400", () => {
  assert.equal((server.match(/status\(400\)/g) || []).length, 2);
  assert.match(server, /typeof v === 'string' && v\.trim\(\)/);
});

test(".env is gitignored and README declares demo limits", () => {
  const ignore = readFileSync(new URL(".gitignore", root), "utf8");
  assert.match(ignore, /^\.env$/m);
  assert.match(readme, /número fictício/i);
  assert.match(readme, /nenhuma ligação sai/i);
});
