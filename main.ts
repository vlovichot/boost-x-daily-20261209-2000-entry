// Entry program for the boost-x-daily-20261209-2000 bounty (Node 22, standard
// library only). It copies POSTS.json from the repository root into the output
// directory and exits 0. Nothing this program writes is scored: the house reads
// POSTS.json from the repository and the posts themselves from X.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const source = join(botDir, "POSTS.json");
const target = join(outDir, "POSTS.json");

// Read and sanity-check the list before copying it, so a broken file fails
// loudly here instead of silently shipping an empty copy.
const raw = readFileSync(source, "utf8");
const parsed = JSON.parse(raw);
if (!parsed || !Array.isArray(parsed.posts) || parsed.posts.length === 0) {
  throw new Error("POSTS.json must hold a non-empty posts array");
}
const statusPattern = /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;
for (const url of parsed.posts) {
  if (typeof url !== "string" || !statusPattern.test(url)) {
    throw new Error(`POSTS.json holds an invalid post address: ${String(url)}`);
  }
}

mkdirSync(outDir, { recursive: true });
writeFileSync(target, raw);
