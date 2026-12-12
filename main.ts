// GRAFT — The Clockwork Orchard: hand-in program (Node 22, stdlib only).
// The game itself is the static site under game/ (index.html + ES modules +
// one stylesheet, no build step, no network). This program copies game/ and
// screenshots/ next to the dossier the judge reads, writing dossier.json with
// the vendored make.fun library under the scorer's caps.
// Locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader, /output is the destination and MAKEFUN_OUTPUT_DIR is unset.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(destination, { recursive: true });
cpSync(join(repoRoot, 'game'), join(destination, 'game'), { recursive: true });
mkdirSync(join(destination, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(destination, 'screenshots'), { recursive: true });
}

// The gate's caps: 160 KiB of source text in the dossier, at most 4
// screenshots of 256 KiB, game/ within 993 entries / 48 MiB / 1000-byte paths.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(destination, caps);
  writeFileSync(join(destination, 'dossier.json'), dossier);
  console.log(`GRAFT handed in: dossier.json (${dossier.length} bytes) in ${destination}`);
} catch (err) {
  console.error(`main.ts: buildDossier refused this entry: ${err instanceof Error ? err.message : err}`);
  process.exitCode = 1;
}
