/* DompetKeluarga — entrypoint (Node 22, standard library only).
   Copies app/ and screenshots/ into the output directory and writes
   dossier.json with buildDossier from vendor/makefun-frontend.ts.
   Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.
   The program is deterministic: two runs write the same bytes. */
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_SCHEMA } from './vendor/makefun-frontend.ts';

const repoRoot: string = dirname(fileURLToPath(import.meta.url));
const outDir: string = process.env.MAKEFUN_OUTPUT_DIR || '/output';

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

const dossier: Uint8Array = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

// Self-check: the dossier we just wrote must parse and carry the schema,
// so a bad hand-in fails here instead of at the gate.
const written = JSON.parse(readFileSync(join(outDir, 'dossier.json'), 'utf8')) as { schema?: string };
if (written.schema !== DOSSIER_SCHEMA) throw new Error(`dossier.json schema is ${String(written.schema)}, expected ${DOSSIER_SCHEMA}`);
const appFiles: number = readdirSync(join(outDir, 'app')).length;
const shots: number = readdirSync(join(outDir, 'screenshots')).length;
console.log(`DompetKeluarga: wrote ${outDir}/dossier.json (${dossier.length} bytes) — app/ ${appFiles} files, screenshots/ ${shots} images`);
