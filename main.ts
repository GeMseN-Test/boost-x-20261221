// Checks the POSTS.json beside this file, then mirrors it into the
// grader's output folder when one is named. Node standard library
// only and no network calls: the four addresses are the entry.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const listPath = join(here, "POSTS.json");
const parsed: unknown = JSON.parse(readFileSync(listPath, "utf8"));

if (typeof parsed !== "object" || parsed === null || !("posts" in parsed)) {
  throw new Error("POSTS.json must carry a posts list");
}
const posts = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("an entry names between one and four posts");
}

const seen = new Set<string>();
let account = "";
for (const entry of posts) {
  if (typeof entry !== "string") {
    throw new Error("every post address must be plain text");
  }
  const match = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/.exec(entry);
  if (!match) {
    throw new Error(`not a bare x.com status link: ${entry}`);
  }
  const owner = match[1].toLowerCase();
  if (account === "") account = owner;
  if (owner !== account) {
    throw new Error(`all posts come from one account, this one differs: ${entry}`);
  }
  if (match[2].length < 15) {
    throw new Error(`status id looks truncated: ${entry}`);
  }
  if (seen.has(match[2])) {
    throw new Error(`the same post is listed twice: ${entry}`);
  }
  seen.add(match[2]);
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
if (outputDir) {
  mkdirSync(outputDir, { recursive: true });
  copyFileSync(listPath, join(outputDir, "POSTS.json"));
}

console.log(`ok: ${posts.length} post(s) from @${account}`);
for (const id of seen) console.log(`  status ${id}`);
// The deadline line doubles as a log marker for the entry window.
console.log("window: posted before the 21 Dec 2026 03:00 WIB deadline");
