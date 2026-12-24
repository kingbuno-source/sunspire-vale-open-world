// Sunspire Vale entry build: copy the static game and its screenshots into the
// output directory, then write the make.fun dossier describing them.
// Locally:  MAKEFUN_OUTPUT_DIR=/tmp/vale-out node main.ts
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Scorer caps for this bounty: four screenshots of at most 256 KiB each and a
// bounded game tree; text_max_bytes is the only cap that shapes dossier bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const src = join(here, name);
  if (existsSync(src)) cpSync(src, join(out, name), { recursive: true });
}

// Plain-language preflight so a local run names every problem at once instead
// of stopping at the first refusal inside buildDossier.
function preflight(): string[] {
  const problems: string[] = [];
  const gameDir = join(out, 'game');
  if (!existsSync(join(gameDir, 'index.html')))
    problems.push('dossier: game/index.html is missing');
  const shotDir = join(out, 'screenshots');
  const shots = existsSync(shotDir) ? readdirSync(shotDir) : [];
  if (shots.length > 4)
    problems.push(`dossier cap: screenshots/ has ${shots.length} files (max 4): ${shots.join(', ')}`);
  for (const name of shots) {
    const bytes = statSync(join(shotDir, name)).size;
    if (bytes > 262144)
      problems.push(`dossier cap: screenshots/${name} is ${bytes} bytes (max 262144)`);
  }
  return problems;
}

mkdirSync(out, { recursive: true });
copyTree('game');
copyTree('screenshots');

const problems = preflight();
if (problems.length) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
} else {
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
    console.log('Sunspire Vale: game + screenshots copied, dossier.json written.');
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  }
}
