// Disposition AZERTY française et clavier affiché à l'écran.
import { h } from './outils.js';

export const DOIGTS = {
  ag: { nom: 'auriculaire gauche', main: 'g' }, ng: { nom: 'annulaire gauche', main: 'g' },
  mg: { nom: 'majeur gauche', main: 'g' }, ig: { nom: 'index gauche', main: 'g' },
  p: { nom: 'pouce', main: 'd' },
  id: { nom: 'index droit', main: 'd' }, md: { nom: 'majeur droit', main: 'd' },
  nd: { nom: 'annulaire droit', main: 'd' }, ad: { nom: 'auriculaire droit', main: 'd' },
};

// [caractère direct, avec Maj, avec AltGr, doigt]
export const RANGEES = [
  [['²', '', '', 'ag'], ['&', '1', '', 'ag'], ['é', '2', '~', 'ng'], ['"', '3', '#', 'mg'], ["'", '4', '{', 'ig'], ['(', '5', '[', 'ig'],
   ['-', '6', '|', 'id'], ['è', '7', '`', 'id'], ['_', '8', '\\', 'md'], ['ç', '9', '^', 'nd'], ['à', '0', '@', 'ad'], [')', '°', ']', 'ad'], ['=', '+', '}', 'ad'], ['#eff', 'Effacer', 2]],
  [['#tab', 'Tab', 1.5], ['a', 'A', '', 'ag'], ['z', 'Z', '', 'ng'], ['e', 'E', '€', 'mg'], ['r', 'R', '', 'ig'], ['t', 'T', '', 'ig'],
   ['y', 'Y', '', 'id'], ['u', 'U', '', 'id'], ['i', 'I', '', 'md'], ['o', 'O', '', 'nd'], ['p', 'P', '', 'ad'], ['^', '¨', '', 'ad'], ['$', '£', '', 'ad'], ['#ent', 'Entrée', 1.5]],
  [['#ver', 'Verr. Maj', 1.75], ['q', 'Q', '', 'ag'], ['s', 'S', '', 'ng'], ['d', 'D', '', 'mg'], ['f', 'F', '', 'ig'], ['g', 'G', '', 'ig'],
   ['h', 'H', '', 'id'], ['j', 'J', '', 'id'], ['k', 'K', '', 'md'], ['l', 'L', '', 'nd'], ['m', 'M', '', 'ad'], ['ù', '%', '', 'ad'], ['*', 'µ', '', 'ad'], ['#ent2', '', 1.25]],
  [['#majg', 'Maj', 1.25], ['<', '>', '', 'ag'], ['w', 'W', '', 'ag'], ['x', 'X', '', 'ng'], ['c', 'C', '', 'mg'], ['v', 'V', '', 'ig'], ['b', 'B', '', 'ig'],
   ['n', 'N', '', 'id'], [',', '?', '', 'id'], [';', '.', '', 'md'], [':', '/', '', 'nd'], ['!', '§', '', 'ad'], ['#majd', 'Maj', 2.75]],
  [['#ctrl', 'Ctrl', 1.5], ['#alt', 'Alt', 1.5], [' ', '', '', 'p', 7], ['#altgr', 'Alt Gr', 1.5], ['#ctrl2', 'Ctrl', 1.5]],
];

const SPECIALE = (t) => t[0].length > 1;
const CHEMINS = new Map();
for (const r of RANGEES) for (const t of r) {
  if (SPECIALE(t)) continue;
  const [base, maj, altgr, doigt] = t;
  const aide = DOIGTS[doigt].main === 'g' ? '#majd' : '#majg'; // Maj avec la main opposée
  if (base !== '^') CHEMINS.set(base, [{ touche: base, doigt }]);
  if (maj && maj !== '¨') CHEMINS.set(maj, [{ touche: base, doigt, avec: aide }]);
  if (altgr && altgr !== '^') CHEMINS.set(altgr, [{ touche: base, doigt, avec: '#altgr' }]);
}
// Touches mortes : d'abord l'accent, puis la voyelle.
const circ = { touche: '^', doigt: 'ad' }, trema = { touche: '^', doigt: 'ad', avec: '#majg' };
for (const [c, v] of ['âa', 'êe', 'îi', 'ôo', 'ûu']) CHEMINS.set(c, [circ, ...CHEMINS.get(v)]);
for (const [c, v] of ['äa', 'ëe', 'ïi', 'öo', 'üu']) CHEMINS.set(c, [trema, ...CHEMINS.get(v)]);

/** Étapes pour taper un caractère (une seule, sauf touches mortes). */
export const chemin = (c) => CHEMINS.get(c) ?? null;

export function phraseDoigt(c, etape = 0) {
  const e = chemin(c)?.[etape];
  if (!e) return '';
  const quoi = e.touche === ' ' ? 'Espace' : e.touche === '^' ? (e.avec ? 'le tréma' : "l'accent ^") : e.touche.length === 1 && /[a-z]/.test(e.touche) ? e.touche.toUpperCase() : e.touche;
  const aide = e.avec === '#altgr' ? 'Alt Gr + ' : e.avec ? 'Maj + ' : '';
  return `${aide}${quoi} : ${DOIGTS[e.doigt].nom}`;
}

export class Clavier {
  constructor({ couleurs = true } = {}) {
    this.touches = new Map();
    this.el = h('div', { class: 'clavier' + (couleurs ? ' couleurs' : ''), 'aria-hidden': 'true' },
      RANGEES.map((r) => h('div', { class: 'rangee' }, r.map((t) => {
        const sp = SPECIALE(t);
        const large = sp ? t[2] : t[4] ?? 1;
        const lettre = !sp && /[a-z]/.test(t[0]);
        const el = h('div', {
          class: 'touche' + (sp ? ' speciale' : ` d-${t[3]}`) + (t[0] === 'f' || t[0] === 'j' ? ' repere' : ''),
          style: `flex:${large} 1 0`,
        }, sp ? h('span', {}, t[1]) : lettre ? h('b', {}, t[0].toUpperCase())
          : t[0] === ' ' ? h('span', {}, 'Espace') : [h('i', {}, t[1]), h('b', {}, t[0])], !sp && t[2] && /[@#€]/.test(t[2]) ? h('u', {}, t[2]) : null);
        this.touches.set(t[0], el);
        return el;
      }))));
    this.mains = h('div', { class: 'mains', 'aria-hidden': 'true' },
      ['ag', 'ng', 'mg', 'ig', 'pg'].map((d) => h('i', { class: `doigt d-${d === 'pg' ? 'p' : d}`, 'data-d': d })),
      h('span', { class: 'ecart' }),
      ['p', 'id', 'md', 'nd', 'ad'].map((d) => h('i', { class: `doigt d-${d}`, 'data-d': d })));
  }
  montrer(c, etape = 0) {
    this.eteindre();
    const e = c && chemin(c)?.[etape];
    if (!e) return;
    this.touches.get(e.touche).classList.add('cible');
    if (e.avec) this.touches.get(e.avec).classList.add('cible');
    const actifs = [e.doigt];
    if (e.avec) actifs.push(e.avec === '#majg' ? 'ag' : e.avec === '#majd' ? 'ad' : 'p');
    for (const f of this.mains.querySelectorAll('.doigt')) f.classList.toggle('actif', actifs.includes(f.dataset.d));
  }
  eteindre() {
    for (const t of this.touches.values()) t.classList.remove('cible');
    for (const f of this.mains.querySelectorAll('.actif')) f.classList.remove('actif');
  }
  flash(c, ok) {
    const e = chemin(c)?.at(-1);
    const el = e && this.touches.get(e.touche);
    if (!el) return;
    const cl = ok ? 'juste' : 'faux';
    el.classList.remove('juste', 'faux');
    void el.offsetWidth;
    el.classList.add(cl);
    setTimeout(() => el.classList.remove(cl), 220);
  }
}
