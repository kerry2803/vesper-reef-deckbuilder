// Episode One: The Glassblower of Vesper Reef — entry program (Node 22,
// standard library only). The game itself is the static game/ folder beside
// this file: a roguelike deckbuilder a desktop browser loads offline, with
// no library and no network request. This program hands it in: it copies
// game/ and screenshots/ to /output and writes /output/dossier.json, the
// summary the judge reads, using the vendored make.fun library.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the game locally with any static server, e.g.:
//   npx serve game   (or open game/index.html in a desktop browser)

import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty: at most 4 screenshots of 256 KiB, at
// most 993 entries and 48 MiB under game/, paths up to 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryTree(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
}

function writeDossier(): boolean {
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
    return true;
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    // The grader keeps a run's output from us, so a local run is where a
    // refusal (too many screenshots, an oversized file) gets read and fixed.
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
    return false;
  }
}

copyEntryTree();
if (writeDossier()) {
  // Guard read-back: the dossier on disk must be the dossier buildDossier
  // writes from the copied tree, byte for byte, or the entry is refused.
  const written = readFileSync(join(out, 'dossier.json'));
  const expected = Buffer.from(buildDossier(out, caps));
  if (!written.equals(expected)) {
    console.error('main.ts: dossier.json read-back differs from buildDossier output');
    process.exitCode = 1;
  }
}
