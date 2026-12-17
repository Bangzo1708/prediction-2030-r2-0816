// The Funniest 2030 Prediction in One Line — rebuild entry.
//
// Three candidate lines were drafted and scored against the judging
// criteria (on-topic 2030 prediction, wit, believability as a slice of
// ordinary 2030 life, wholesome G-rated tone, and one-line punch).
// The program picks the highest-scoring candidate deterministically,
// validates it, and writes it as a single line to /output/entry.txt.

import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUTPUT_PATH = "/output/entry.txt";
const MAX_LENGTH = 160;

interface Scores {
  onTopic: number; // clearly a prediction about life in 2030
  wit: number; // surprise / specificity / wry twist, not a generic gag
  believability: number; // plausible slice of ordinary 2030 life
  wholesome: number; // G-rated, kind, nobody is the butt of the joke
  punch: number; // tight single line that reads well out loud
}

interface Candidate {
  line: string;
  scores: Scores;
  note: string;
}

const CANDIDATES: Candidate[] = [
  {
    line: "In 2030, my dentist will text my toothbrush, my toothbrush will snitch on my midnight snacks, and I'll still pretend it was the cat.",
    scores: { onTopic: 5, wit: 5, believability: 4, wholesome: 5, punch: 5 },
    note: "Connected-health snitching meets a timeless excuse: the cat.",
  },
  {
    line: "By 2030, every apartment building will have a quiet-hours app, and the loudest neighbor will be the first to report everyone else.",
    scores: { onTopic: 5, wit: 4, believability: 5, wholesome: 5, punch: 4 },
    note: "Wry and very believable, but the twist is a familiar hypocrite gag.",
  },
  {
    line: "In 2030, grandma's recipe will come with a QR code, a video, and her warning: 'Add salt until it tastes like mine, not like the tutorial.'",
    scores: { onTopic: 5, wit: 4, believability: 5, wholesome: 5, punch: 4 },
    note: "Warm and specific; slightly softer punch than the toothbrush line.",
  },
];

function totalScore(candidate: Candidate): number {
  const s = candidate.scores;
  return s.onTopic + s.wit + s.believability + s.wholesome + s.punch;
}

// Deterministic selection: highest total score wins; ties break toward
// the shorter line (tighter punch), then toward the earlier candidate.
function pickWinner(candidates: Candidate[]): Candidate {
  if (candidates.length === 0) {
    throw new Error("No candidates to pick from.");
  }
  let winner = candidates[0];
  for (const candidate of candidates.slice(1)) {
    const scoreDiff = totalScore(candidate) - totalScore(winner);
    if (scoreDiff > 0) {
      winner = candidate;
    } else if (
      scoreDiff === 0 &&
      candidate.line.length < winner.line.length
    ) {
      winner = candidate;
    }
  }
  return winner;
}

function validateLine(line: string): void {
  if (line.trim().length === 0) {
    throw new Error("Entry line must not be empty.");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("Entry must be exactly one line.");
  }
  if (line.length > MAX_LENGTH) {
    throw new Error(
      `Entry is ${line.length} characters; the limit is ${MAX_LENGTH}.`,
    );
  }
  if (!line.includes("2030")) {
    throw new Error("Entry must be a prediction about 2030.");
  }
}

function writeEntry(line: string): void {
  const contents = line + "\n";
  try {
    writeFileSync(OUTPUT_PATH, contents, "utf8");
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== "ENOENT") {
      throw error;
    }
    // /output does not exist yet (local run): create it, then retry.
    // In the grader /output already exists, so this branch never runs
    // and the mount point itself is never touched.
    mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
    writeFileSync(OUTPUT_PATH, contents, "utf8");
  }
  try {
    chmodSync(OUTPUT_PATH, 0o644);
  } catch {
    // The file is written; a chmod failure must not fail the entry.
  }
}

function main(): void {
  // Every candidate must be a legal entry before it can compete, so a
  // high score can never smuggle an over-long or multi-line joke through.
  for (const candidate of CANDIDATES) {
    validateLine(candidate.line);
  }
  const winner = pickWinner(CANDIDATES);
  const ranked = [...CANDIDATES].sort(
    (a, b) => totalScore(b) - totalScore(a),
  );
  const margin =
    ranked.length > 1 ? totalScore(ranked[0]) - totalScore(ranked[1]) : 0;
  writeEntry(winner.line);
  console.log(
    `Winner scored ${totalScore(winner)}/25 (margin ${margin} over the ` +
      `runner-up): ${winner.note}`,
  );
  console.log(
    `Wrote ${winner.line.length}/${MAX_LENGTH} characters to ${OUTPUT_PATH}:`,
  );
  console.log(winner.line);
}

main();
