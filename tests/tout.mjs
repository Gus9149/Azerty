// Tous les tests, en parallèle : node tests/tout.mjs [dossier des captures]
import { spawn } from 'node:child_process';
import { join } from 'node:path';
const ici = import.meta.dirname, suite = [['--test', join(ici, 'parcours.test.mjs')], ...['lecons', 'avance', 'jeux', 'pluie', 'suivi'].map((p) => [join(ici, 'navigateur.mjs'), p, ...process.argv.slice(2)])];
const codes = await Promise.all(suite.map((a) => new Promise((r) => {
  const t = Date.now(), p = spawn(process.execPath, a, { stdio: ['ignore', 'pipe', 'pipe'] });
  let s = '';
  p.stdout.on('data', (d) => (s += d)); p.stderr.on('data', (d) => (s += d));
  p.on('close', (c) => { console.log(`${c ? 'ÉCHEC' : 'ok'} ${a.at(1).split(/[\\\\/]/).pop()} ${Math.round((Date.now() - t) / 1000)} s` + (c ? '\n' + s : '')); r(c); });
})));
process.exitCode = codes.some(Boolean) ? 1 : 0;
