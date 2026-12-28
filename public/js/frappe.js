// Moteur de frappe. Les caractères viennent d'un champ invisible (événement input) : c'est le seul moyen fiable
// d'obtenir ê ou ï avec les touches mortes. keydown ne sert qu'aux touches de service.
import { h, son } from './outils.js';
import { chemin, phraseDoigt } from './clavier.js';

const champ = h('input', { class: 'champ-frappe', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Zone de frappe' });
document.body.append(champ);
let actuel = null;

function vider() {
  const t = champ.value;
  champ.value = '';
  if (actuel) for (const c of t) actuel?.car(c);
}
champ.addEventListener('input', (e) => { if (!e.isComposing) vider(); });
champ.addEventListener('compositionend', vider);
champ.addEventListener('paste', (e) => e.preventDefault());
champ.addEventListener('keydown', (e) => {
  if (!actuel) return;
  document.body.classList.toggle('verr-maj', e.getModifierState('CapsLock'));
  if (e.key === 'Dead') return e.repeat ? e.preventDefault() : actuel.morte?.();
  if (e.key === 'Escape') { e.preventDefault(); return actuel.echap?.(); }
  if (e.ctrlKey && !e.altKey) return; // raccourcis du navigateur ; Alt Gr = Ctrl + Alt
  if (e.repeat || ['Backspace', 'Tab', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Delete', 'Home', 'End'].includes(e.key)) e.preventDefault();
});
champ.addEventListener('keyup', (e) => document.body.classList.toggle('verr-maj', !!actuel && e.getModifierState('CapsLock')));
champ.addEventListener('blur', () => setTimeout(() => { if (actuel && document.hasFocus()) champ.focus({ preventScroll: true }); }, 0));
window.addEventListener('focus', () => { if (actuel) champ.focus({ preventScroll: true }); });

/** Branche la frappe sur un écran. Renvoie la fonction qui débranche. */
export function ecouter(ecran) {
  actuel = ecran;
  champ.value = '';
  champ.focus({ preventScroll: true });
  return () => { if (actuel === ecran) { actuel = null; champ.blur(); document.body.classList.remove('verr-maj'); } };
}

/** Compte les frappes, les erreurs par touche et le temps réellement passé à taper. */
export class Mesure {
  constructor() { this.justes = 0; this.erreurs = 0; this.ms = 0; this.dernier = 0; this.t = new Map(); }
  noter(attendu, ok) {
    const m = performance.now();
    if (this.dernier) this.ms += Math.min(5000, m - this.dernier); // une longue pause ne compte que 5 s
    this.dernier = m;
    if (attendu) {
      const x = this.t.get(attendu) ?? [0, 0];
      if (ok) x[0]++; else x[1]++;
      this.t.set(attendu, x);
    }
    ok ? this.justes++ : this.erreurs++;
  }
  get precision() { const n = this.justes + this.erreurs; return n ? Math.round((1000 * this.justes) / n) / 10 : 100; }
  get mpm() { return this.ms > 0 ? Math.round((this.justes / 5 / (this.ms / 60000)) * 10) / 10 : 0; }
  get touches() { return [...this.t].map(([c, [f, e]]) => [c, f, e]); }
  bilan() { return { mpm: this.mpm, precision: this.precision, duree: Math.round(this.ms / 1000), touches: this.touches }; }
}

/** Un texte à recopier : il faut taper la bonne touche pour avancer. */
export class Copie {
  constructor(texte, { clavier, surChange, surFin, surEchap }) {
    Object.assign(this, { texte: [...texte], clavier, surChange, surFin, pos: 0, etape: 0, mesure: new Mesure() });
    this.echap = surEchap;
    this.lettres = [];
    const mots = [];
    let mot = h('span', { class: 'mot' });
    for (const c of this.texte) {
      const s = h('span', { class: c === ' ' ? 'car esp' : 'car' }, c === ' ' ? '\u00a0' : c);
      this.lettres.push(s);
      mot.append(s);
      if (c === ' ') { mots.push(mot, document.createElement('wbr')); mot = h('span', { class: 'mot' }); }
    }
    mots.push(mot);
    this.el = h('div', { class: 'texte' }, mots);
    this.aide = h('p', { class: 'aide-doigt' });
  }
  demarrer() { this.stop = ecouter(this); this.placer(); }
  placer() {
    const c = this.texte[this.pos], el = this.lettres[this.pos];
    this.lettres[this.pos - 1]?.classList.remove('ici');
    el.classList.add('ici');
    this.guider();
    // La ligne en cours reste la deuxième affichée, sans couper de ligne.
    const st = getComputedStyle(this.el), haut = Math.max(0, el.offsetTop - this.lettres[0].offsetTop - parseFloat(st.lineHeight));
    if (haut !== this.haut) this.el.scrollTo({ top: (this.haut = haut), behavior: 'smooth' });
    this.surChange?.(this.pos / this.texte.length, c);
  }
  guider() {
    const c = this.texte[this.pos];
    this.clavier?.montrer(c, this.etape);
    this.aide.textContent = phraseDoigt(c, this.etape);
  }
  morte() { if (chemin(this.texte[this.pos])?.length > 1) { this.etape = 1; this.guider(); } }
  car(c) {
    const attendu = this.texte[this.pos], ok = c === attendu, el = this.lettres[this.pos];
    this.mesure.noter(attendu, ok);
    this.clavier?.flash(ok ? attendu : c, ok);
    this.etape = 0;
    if (!ok) {
      son('faux');
      el.classList.add('rate');
      el.classList.remove('secoue'); void el.offsetWidth; el.classList.add('secoue');
      return this.guider();
    }
    son('juste');
    el.classList.add('fait');
    this.pos++;
    if (this.pos < this.texte.length) return this.placer();
    el.classList.remove('ici');
    this.arreter();
    this.surFin(this.mesure.bilan());
  }
  arreter() { this.stop?.(); this.clavier?.eteindre(); }
}
