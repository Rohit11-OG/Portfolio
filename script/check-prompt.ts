import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { projects } from "../client/src/data/projects";

const prompts = ["../api/chat.ts", "../server/routes.ts"].map((file) => {
  const source = readFileSync(new URL(file, import.meta.url), "utf8").replace(/\r\n/g, "\n");
  const match = source.match(/const PROFILE_CONTEXT = `([\s\S]*?)`;/);
  assert.ok(match, `no PROFILE_CONTEXT in ${file}`);
  return match[1];
});
assert.equal(prompts[0], prompts[1], "the two chatbot prompts differ");
for (const { title } of projects) {
  const name = title.split(" - ")[0];
  assert.ok(prompts[0].includes(name), `chatbot does not know ${name}`);
}
console.log("prompt ok");

// both copies must call the same model, and NVIDIA switched llama-3.1-8b-instruct off on 2026-08-26
const model = (source: string) => source.match(/model: "([^"]+)"/)?.[1];
const [vercel, express] = ["../api/chat.ts", "../server/routes.ts"].map((file) =>
  model(readFileSync(new URL(file, import.meta.url), "utf8")),
);
assert.equal(vercel, express);
assert.notEqual(vercel, "meta/llama-3.1-8b-instruct");
console.log("chat model ok");
