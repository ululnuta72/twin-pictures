// Twin Pictures hand-in (Node 22, standard library only).
// The game is static files under game/ — canvas-painted picture-book scenes,
// synthesised audio, no library, no network — so it plays offline in a desktop
// browser. This program is only the courier: it copies game/ and screenshots/
// from beside this file into /output and writes /output/dossier.json with the
// vendored make.fun library (cover screenshot first: Harbor Dawn mid-hunt with
// three differences ringed and five still hiding, then the Night Market, the
// Alpine Village hint shimmer, and the scene-picker menu).
//
// Play locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
console.log('Twin Pictures: packing both pictures, the gold rings and four screenshots.');

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: at most 4 screenshots of 256 KiB, at most 993 entries
// and 48 MiB under game/, paths at most 1000 bytes, dossier text 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log('Twin Pictures: dossier written.');
