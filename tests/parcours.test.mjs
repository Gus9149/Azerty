import test from 'node:test';
import assert from 'node:assert/strict';
import { LECONS, PALIERS, AGES, exercice, noter, objectifs, exerciceSurMesure, connusPar, leconOuverte, lecon, classer } from '../public/js/parcours.js';
import { chemin } from '../public/js/clavier.js';
import { hasard } from '../public/js/outils.js';

test('chaque exercice se tape avec les touches déjà apprises, sur un AZERTY', () => {
  for (const age of Object.keys(AGES)) for (const l of LECONS) for (let g = 0; g < 40; g++) {
    const t = exercice(l, age, hasard(`${l.id}${age}${g}`));
    assert.ok(t.length >= 30 && t.length < 480, `${l.id} ${age} : longueur ${t.length}`);
    for (const c of t) {
      assert.ok(l.connus.includes(c), `${l.id} ${age} : « ${c} » pas encore appris dans « ${t} »`);
      assert.ok(chemin(c), `${l.id} : « ${c} » absent du clavier`);
    }
    for (const c of l.nouvelles) if (!/[A-Z]/.test(c)) assert.ok(t.includes(c), `${l.id} ${age} : « ${c} » jamais tapé`);
    assert.ok(!/undefined|NaN|  /.test(t), t);
  }
});
test('assez de variété', () => {
  for (const age of Object.keys(AGES)) for (const l of LECONS.filter((x) => x.genre === 'phrases' || x.genre === 'noms')) {
    const n = new Set(Array.from({ length: 60 }, (_, g) => exercice(l, age, hasard(g)))).size;
    assert.ok(n >= 6, `${l.id} ${age} : ${n} variantes`);
  }
});
test('classement : égalités et joueurs sans résultat', () => {
  const l = classer([{ n: 'a', v: 0 }, { n: 'b', v: 5 }, { n: 'c', v: 9 }, { n: 'd', v: 5 }, { n: 'e', v: 2 }], (p) => p.v);
  assert.deepEqual(l.map((x) => [x.p.n, x.rang]), [['c', 1], ['b', 2], ['d', 2], ['e', 4], ['a', 0]]);
});
test('notes', () => {
  const l = lecon('2-1');
  assert.equal(noter(l, 'moyen', 86, 1), 1);
  assert.equal(noter(l, 'moyen', 100, 60), 3);
  assert.equal(noter(l, 'moyen', 50, 60), 0);
  for (const x of LECONS) for (const a of Object.keys(AGES)) { const o = objectifs(x, a); assert.ok(o[0].v <= o[1].v && o[1].v <= o[2].v && o[0].p <= o[1].p); }
});
test('ouverture des leçons et exercice sur mesure', () => {
  const p = { age: 'petit', meilleurs: {}, touches: [{ touche: 'j', frappes: 20, erreurs: 6 }], serie: 0, duree: 0 };
  assert.ok(leconOuverte(p, lecon('1-1')) && leconOuverte(p, lecon('1-defi')));
  assert.ok(!leconOuverte(p, lecon('1-2')) && !leconOuverte(p, lecon('2-1')));
  assert.ok([...exerciceSurMesure(p)].every((c) => connusPar(p).includes(c)));
  p.meilleurs['lecon:1-defi'] = { etoiles: 1 };
  assert.ok(leconOuverte(p, lecon('2-1')));
  assert.equal(PALIERS.length, 10);
});
