// Entry for make.fun's "The Worst Excuse for Replying k to a
// Three-Paragraph Message" bounty
// (u-ryns-the-worst-excuse-for-replying-k-to-a-three-a512a707).
// Writes exactly one line — the excuse for replying "k" to a
// three-paragraph message — to /output/entry.txt, with no trailing
// newline, so the file's length is exactly the line's length
// (146 characters, within the 1-280 limit).
// Fully deterministic: a fixed string, no randomness, no time, no network.
// The excuse is specific and vivid (read it twice, a tear-up-worthy
// draft in my head) and lands as a punchline: autocorrect condensing
// a whole soul into one lowercase k.

import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";

const OUTPUT_DIR =
  process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? "/output";
const OUTPUT_PATH = `${OUTPUT_DIR}/entry.txt`;

const EXCUSE =
  "I read all three paragraphs twice, drafted a reply so good it made me tear up, and then autocorrect condensed my entire soul into one lowercase k.";

// The kit's gate: UTF-8 text of 1 to 280 characters, not only whitespace.
const MAX_CHARS = 280;

// Fail loudly instead of producing a bad entry.
if (EXCUSE.length < 1 || EXCUSE.length > MAX_CHARS || EXCUSE.trim() === "") {
  throw new Error(
    `Excuse must be 1-${MAX_CHARS} non-whitespace characters, got ${EXCUSE.length}`,
  );
}
if (EXCUSE.includes("\n") || EXCUSE.includes("\r")) {
  throw new Error("Excuse must be a single line");
}
// The entry is plain English: reject any non-ASCII character so the
// character count and the byte count can never disagree, and so the
// gate's length check reads the same value in characters and bytes.
if (/[^\x00-\x7F]/.test(EXCUSE)) {
  throw new Error("Excuse must be ASCII-only");
}

mkdirSync(OUTPUT_DIR, { recursive: true });

// Write atomically via a temp file so a partial write can never
// leave a corrupt entry behind, then verify what landed on disk.
const tmpPath = `${OUTPUT_PATH}.tmp`;
writeFileSync(tmpPath, EXCUSE, { encoding: "utf8" });
renameSync(tmpPath, OUTPUT_PATH);

// Verify what landed on disk by comparing raw bytes, not decoded
// text: the file must be exactly the entry's UTF-8 bytes, no trailing
// newline, no BOM, no encoding surprise.
const written = readFileSync(OUTPUT_PATH);
const expected = Buffer.from(EXCUSE, "utf8");
if (written.length !== expected.length || !written.equals(expected)) {
  throw new Error("Verification failed: /output/entry.txt does not match");
}

console.log(`Wrote ${written.length}-byte entry to ${OUTPUT_PATH}`);
