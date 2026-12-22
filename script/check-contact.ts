import assert from "node:assert/strict";
import { buildMailto } from "../client/src/lib/mailto";

const link = buildMailto("rohitm7298@gmail.com", {
  name: "A & B",
  email: "a@b.co",
  subject: "Role? #1",
  message: "Hi & hello\n50% remote + onsite",
});
assert.ok(link.startsWith("mailto:rohitm7298@gmail.com?"));
assert.ok(!link.includes("+")); // mail apps show "+" literally, so spaces must be %20
const q = new URL(link).searchParams;
assert.equal(q.get("subject"), "Role? #1");
assert.equal(q.get("body"), "Hi & hello\r\n50% remote + onsite\r\n\r\nA & B <a@b.co>");
console.log("contact ok");
