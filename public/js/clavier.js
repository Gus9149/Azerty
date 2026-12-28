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

// ---------- Mains ----------
// Vues de dessus, posées sur la rangée de repos ; le doigt utile se tend vers sa touche.
const REPOS = { ag: 'q', ng: 's', mg: 'd', ig: 'f', id: 'j', md: 'k', nd: 'l', ad: 'm' };
const DOIGTS_MAIN = { g: ['ag', 'ng', 'mg', 'ig', 'pg'], d: ['ad', 'nd', 'md', 'id', 'pd'] };
const LARGEUR = [0.62, 0.72, 0.75, 0.74, 0.86]; // auriculaire, annulaire, majeur, index, pouce
const RECUL = [0.5, 0.14, 0, 0.12]; // hauteur des articulations
const svg = (tag, a = {}, ...enfants) => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in a) e.setAttribute(k, a[k]);
  e.append(...enfants);
  return e;
};
class Mains {
  constructor(touches, clavier) {
    this.touches = touches; this.clavier = clavier; this.actifs = {};
    this.d = {};
    this.el = svg('svg', { class: 'mains', 'aria-hidden': 'true' });
    for (const cote of ['g', 'd']) {
      const contour = svg('g', { class: 'contour' }), peau = svg('g', { class: 'peau' }), ongles = svg('g', { class: 'ongles' });
      const paume = [svg('path', { class: 'paume' }), svg('path', { class: 'paume' })];
      contour.append(paume[0]); peau.append(paume[1]);
      this.d['paume' + cote] = paume;
      const vifs = svg('g');
      for (const id of DOIGTS_MAIN[cote]) {
        const x = { traits: [svg('path'), svg('path')], ongle: svg('ellipse'), vif: svg('path', { class: `vif d-${id[0] === 'p' ? 'p' : id}` }) };
        contour.append(x.traits[0]); peau.append(x.traits[1]); ongles.append(x.ongle); vifs.append(x.vif);
        this.d[id] = x;
      }
      this.el.append(svg('g', { class: 'main' }, contour, peau, ongles), vifs);
    }
    new ResizeObserver(() => this.placer()).observe(clavier);
  }
  centre(id) { const t = this.touches.get(id); return { x: t.offsetLeft + t.offsetWidth / 2, y: t.offsetTop + t.offsetHeight / 2 }; }
  /** actifs : { doigt: touche visée } */
  viser(actifs) { this.actifs = actifs; this.placer(); }
  placer() {
    if (!this.clavier.offsetWidth) return;
    const h1 = this.touches.get('f').offsetHeight, rang = this.centre('v').y - this.centre('f').y, bas = this.centre('f').y;
    for (const cote of ['g', 'd']) {
      const s = cote === 'g' ? 1 : -1, ids = DOIGTS_MAIN[cote];
      const milieu = (this.centre(REPOS[ids[1]]).x + this.centre(REPOS[ids[2]]).x) / 2 + s * h1 * 0.1;
      const art = ids.slice(0, 4).map((id, i) => ({ x: milieu + (this.centre(REPOS[id]).x - milieu) * 0.56, y: bas + rang * (2.55 + RECUL[i]) }));
      ids.forEach((id, i) => {
        const pouce = i === 4, l = LARGEUR[i] * h1, x = this.d[id], cible = this.actifs[id];
        const but = this.centre(cible ?? (pouce ? ' ' : REPOS[id]));
        if (pouce && (!cible || cible === ' ')) but.x = this.centre(cote === 'g' ? 'v' : 'n').x + s * h1 * 0.25;
        const bout = { x: but.x, y: but.y + h1 * (pouce ? 0.12 : 0.62) };
        const de = pouce ? { x: art[3].x - s * h1 * 0.1, y: art[3].y + rang * 1.5 } : art[i];
        // Une légère courbure, comme un doigt détendu.
        const pli = pouce ? { x: bout.x - s * h1 * 0.15, y: bout.y + rang * 1.05 } : { x: de.x + (bout.x - de.x) * 0.72, y: de.y + (bout.y - de.y) * 0.5 };
        const trace = `M${de.x} ${de.y}Q${pli.x} ${pli.y} ${bout.x} ${bout.y}`;
        x.traits[0].setAttribute('d', trace); x.traits[0].setAttribute('stroke-width', l + 4);
        x.traits[1].setAttribute('d', trace); x.traits[1].setAttribute('stroke-width', l);
        x.vif.setAttribute('d', trace); x.vif.setAttribute('stroke-width', l);
        x.vif.classList.toggle('actif', !!cible);
        const angle = (Math.atan2(bout.y - pli.y, bout.x - pli.x) * 180) / Math.PI + 90;
        const o = { cx: bout.x, cy: bout.y - l * 0.08, rx: l * 0.25, ry: l * 0.33, transform: `rotate(${angle} ${bout.x} ${bout.y})` };
        for (const k in o) x.ongle.setAttribute(k, o[k]);
      });
      const [a, , c, i] = art, y = a.y + rang * 3.2, e = h1 * 0.33;
      const paume = `M${a.x - s * e} ${a.y}Q${c.x} ${c.y - rang * 0.55} ${i.x + s * e} ${i.y}Q${i.x + s * e * 1.5} ${i.y + rang * 1.4} ${i.x} ${y}L${a.x + s * e} ${y}Q${a.x - s * e * 1.6} ${a.y + rang * 1.2} ${a.x - s * e} ${a.y}Z`;
      for (const p of this.d['paume' + cote]) p.setAttribute('d', paume);
    }
  }
}

export class Clavier {
  constructor({ couleurs = true } = {}) {
    this.touches = new Map();
    const clavier = h('div', { class: 'clavier' + (couleurs ? ' couleurs' : '') },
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
    this.mains = new Mains(this.touches, clavier);
    this.el = h('div', { class: 'poste', 'aria-hidden': 'true' }, clavier, this.mains.el);
  }
  montrer(c, etape = 0) {
    this.eteindre();
    const e = c && chemin(c)?.[etape];
    if (!e) return;
    this.touches.get(e.touche).classList.add('cible');
    if (e.avec) this.touches.get(e.avec).classList.add('cible');
    const actifs = { [e.doigt === 'p' ? 'pd' : e.doigt]: e.touche };
    if (e.avec) actifs[{ '#majg': 'ag', '#majd': 'ad', '#altgr': 'pd' }[e.avec]] = e.avec;
    this.mains.viser(actifs);
  }
  eteindre() {
    for (const t of this.touches.values()) t.classList.remove('cible');
    this.mains.viser({});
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
