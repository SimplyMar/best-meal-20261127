// Writes one sentence (1..200 UTF-8 code points) about the best meal ever had to /output/entry.txt.
// Offline, deterministic, zero external dependencies.
import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUTPUT_PATH = "/output/entry.txt";
const MAX_CODE_POINTS = 200;

const MEAL_MEMORY =
  "My best meal was blistered fried duck over hot rice with tart green-mango sambal on a wobbly Surabaya alley stool at 1 a.m., monsoon rain drumming on the tarp inches above my head.";

function formatMealSentence(raw: string): string {
  const line = raw.trim();
  if (line.length === 0 || /[\r\n]/.test(line)) {
    throw new Error("Entry must be a single non-empty line");
  }
  const codePoints = [...line].length;
  if (codePoints < 1 || codePoints > MAX_CODE_POINTS) {
    throw new Error(`Entry is ${codePoints} code points; must be 1..${MAX_CODE_POINTS}`);
  }
  return line;
}

function validateSentenceGuards(sentence: string): void {
  if (/[\x00-\x1f\x7f]/.test(sentence)) {
    throw new Error("Meal sentence contains disallowed ASCII control characters");
  }
  const utf8Bytes = Buffer.byteLength(sentence, "utf8");
  if (utf8Bytes === 0 || utf8Bytes > 800) {
    throw new Error(`Unexpected UTF-8 byte length for meal sentence: ${utf8Bytes}`);
  }
}

function writeEntry(path: string, content: string): void {
  validateSentenceGuards(content);
  mkdirSync(dirname(path), { recursive: true, mode: 0o755 });
  writeFileSync(path, content, { encoding: "utf8", mode: 0o644 });
  try {
    chmodSync(path, 0o644);
  } catch {
    // Ignore on platforms without POSIX mode bits.
  }
}

writeEntry(OUTPUT_PATH, formatMealSentence(MEAL_MEMORY));
