// The Twinlight Gallery — hand-in program (Node 22, standard library only).
//
// The game itself is the static site under game/: six pairs of paintings
// drawn with canvas code, no build step and no network requests. This
// program's only job is to hand that site in: copy game/ and screenshots/
// from beside this file into the output directory (/output in the grader,
// MAKEFUN_OUTPUT_DIR anywhere else) and write dossier.json there with the
// vendored make.fun library, under the same caps the scorer applies.
//
// Run it locally with:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play the game with:   node serve.ts   then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps mirrored from the scorer: dossier text, screenshot count/size, and
// the size of the game tree. Anything over a cap is refused here first,
// with the library's own message, instead of failing silently at grading.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyIntoOutput(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  mkdirSync(to, { recursive: true });
  if (existsSync(from)) cpSync(from, to, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyIntoOutput('game');
copyIntoOutput('screenshots');

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`dossier.json written (${dossier.length} bytes) to ${outputDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
