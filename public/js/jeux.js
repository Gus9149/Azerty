// Les mini-jeux. Chacun reçoit { zone, profil, connus, fin, quitter } et renvoie une fonction d'arrêt.
import { h, son, tirer, melanger } from './outils.js';
import { Clavier, chemin } from './clavier.js';
import { ecouter, Mesure } from './frappe.js';
import { motsPour } from './parcours.js';

const RYTHME = { petit: 0.6, moyen: 1, grand: 1.5 };
const lettresSimples = (connus) => [...new Set(connus)].filter((c) => c !== ' ' && chemin(c)?.length === 1 && !/[A-Z]/.test(c));

function boucle(tic) {
  let id, avant = performance.now(), fini = false;
  const f = (t) => {
    if (fini) return;
    const dt = Math.min(0.1, Math.max(0, (t - avant) / 1000)); // onglet caché : le jeu ne saute pas
    avant = t;
    tic(dt);
    if (!fini) id = requestAnimationFrame(f);
  };
  id = requestAnimationFrame(f);
  return () => { fini = true; cancelAnimationFrame(id); };
}
function tableau(...noms) {
  const v = {}, el = h('div', { class: 'tableau' }, noms.map((n) => h('div', {}, h('span', {}, n), (v[n] = h('b', {}, '0')))));
  return { el, dire: (n, x) => { if (v[n].textContent !== String(x)) v[n].textContent = x; } };
}
const etoilesScore = (s) => (s >= 300 ? 3 : s >= 150 ? 2 : s >= 50 ? 1 : 0);

function pluie({ zone, profil, connus, fin, quitter }) {
  const r = RYTHME[profil.age], mesure = new Mesure(), t = tableau('Score', 'Série', 'Vies');
  const lettres = lettresSimples(connus), mots = motsPour(connus, profil.age).filter((m) => m.length > 1 && m.length < 9);
  const ciel = h('div', { class: 'arene ciel' }, h('div', { class: 'sol' }));
  zone.append(t.el, ciel);
  let gouttes = [], score = 0, serie = 0, vies = 5, temps = 0, prochaine = 0.3, cible = null;
  const oter = (g) => { gouttes = gouttes.filter((x) => x !== g); if (cible === g) cible = null; };
  const creer = () => {
    const prises = new Set(gouttes.map((g) => g.mot[0]));
    const envie = temps > 12 && mots.length > 10 && Math.random() < 0.45 ? mots : lettres;
    const mot = tirer(envie.filter((m) => !prises.has(m[0])));
    if (!mot) return;
    const el = h('div', { class: 'goutte' }, [...mot].map((c) => h('span', {}, c)));
    ciel.append(el);
    gouttes.push({ mot, el, n: 0, y: -8, v: (100 / (mot.length > 1 ? 15 : 11)) * r * (1 + temps / 90) });
    el.style.left = `${3 + Math.random() * Math.max(5, 88 - mot.length * 3.5)}%`;
  };
  const afficher = () => { t.dire('Score', score); t.dire('Série', serie); t.dire('Vies', '♥'.repeat(vies) || '0'); };
  const arretBoucle = boucle((dt) => {
    temps += dt; prochaine -= dt;
    if (prochaine <= 0 && gouttes.length < 9) { creer(); prochaine = Math.max(0.55, 2.3 / r / (1 + temps / 70)); }
    for (const g of [...gouttes]) {
      g.y += g.v * dt;
      g.el.style.top = `${g.y}%`;
      if (g.y > 88) { oter(g); g.el.classList.add('plouf'); setTimeout(() => g.el.remove(), 300); vies--; serie = 0; son('perdu'); afficher(); if (vies <= 0) return terminer(); }
    }
  });
  const debrancher = ecouter({
    echap: quitter,
    car(c) {
      cible ??= gouttes.filter((g) => g.mot[0] === c).sort((a, b) => b.y - a.y)[0] ?? null;
      const attendu = cible?.mot[cible.n], ok = attendu === c;
      mesure.noter(attendu, ok);
      if (!ok) { serie = 0; son('faux'); return afficher(); }
      cible.el.children[cible.n].classList.add('fait');
      cible.el.classList.add('visee');
      cible.n++;
      if (cible.n === cible.mot.length) {
        const g = cible;
        oter(g); g.el.classList.add('touchee'); setTimeout(() => g.el.remove(), 260);
        serie++; score += g.mot.length * 5 + Math.min(10, serie); son('point');
      } else son('juste');
      afficher();
    },
  });
  const stop = () => { arretBoucle(); debrancher(); };
  const terminer = () => { stop(); fin({ ...mesure.bilan(), score, etoiles: etoilesScore(score) }); };
  afficher();
  return stop;
}

function fantomes({ zone, profil, connus, fin, quitter }) {
  const r = RYTHME[profil.age], mesure = new Mesure(), t = tableau('Score', 'Série', 'Temps');
  const lettres = lettresSimples(connus).filter((c) => !chemin(c)[0].avec);
  const cl = new Clavier();
  const plateau = h('div', { class: 'hante' }, cl.el);
  zone.append(t.el, plateau, cl.mains);
  let actifs = [], score = 0, serie = 0, temps = 0, prochain = 0.4;
  const cacher = (f) => { actifs = actifs.filter((x) => x !== f); f.el.remove(); f.hote.classList.remove('cible'); };
  const arretBoucle = boucle((dt) => {
    temps += dt; prochain -= dt;
    for (const f of [...actifs]) if ((f.reste -= dt) <= 0) { cacher(f); serie = 0; }
    if (prochain <= 0) {
      const c = tirer(lettres.filter((x) => !actifs.some((f) => f.c === x)));
      if (c && actifs.length < 3) {
        const hote = cl.touches.get(c), el = h('span', { class: 'fantome' }, '👻');
        hote.append(el); hote.classList.add('cible');
        actifs.push({ c, el, hote, reste: Math.max(1, (3.6 / r) * (1 - temps / 110)) });
      }
      prochain = Math.max(0.5, (1.7 / r) * (1 - temps / 100));
    }
    t.dire('Score', score); t.dire('Série', serie); t.dire('Temps', Math.max(0, Math.ceil(60 - temps)));
    if (temps >= 60) { stop(); fin({ ...mesure.bilan(), score, etoiles: etoilesScore(score) }); }
  });
  const debrancher = ecouter({
    echap: quitter,
    car(c) {
      const f = actifs.find((x) => x.c === c);
      mesure.noter(f ? c : actifs[0]?.c, !!f);
      cl.flash(c, !!f);
      if (!f) { serie = 0; son('faux'); return; }
      cacher(f); serie++; score += 8 + Math.min(12, serie); son('point');
    },
  });
  const stop = () => { arretBoucle(); debrancher(); };
  return stop;
}

function course({ zone, profil, connus, fin, quitter }) {
  const mesure = new Mesure(), mots = motsPour(connus, profil.age).filter((m) => m.length > 2);
  const n = { petit: 8, moyen: 14, grand: 24 }[profil.age], suite = melanger(mots).slice(0, n), texte = [...suite.join(' ')];
  // Les adversaires roulent autour de la vitesse habituelle de l'enfant.
  const passe = profil.historique.filter((x) => x.type === 'lecon' && +x.mpm > 0).slice(-8).map((x) => +x.mpm);
  const base = Math.max(4, passe.length ? passe.reduce((a, b) => a + b, 0) / passe.length : 7);
  const pilotes = [[profil.avatar, profil.nom, 0], ['🐢', 'Tortillard', 0.7], ['🐇', 'Zigzag', 0.9], ['🐆', 'Turbo', 1.08]]
    .map(([a, nom, f]) => ({ nom, f, x: 0, kart: h('span', { class: 'kart' + (f ? ' rival' : '') }, a), rang: h('b', { class: 'rang' }) }));
  const piste = h('div', { class: 'piste' }, pilotes.map((p) => h('div', { class: 'couloir' }, h('span', { class: 'nom-pilote' }, p.nom), h('div', { class: 'route' }, p.kart), p.rang)));
  const ligne = h('div', { class: 'ligne-course' }), depart = h('div', { class: 'depart' }, '3');
  zone.append(piste, ligne, depart);
  let pos = 0, attente = 3, arrives = 0, monRang = 0;
  const lettres = texte.map((c) => h('span', { class: 'car' }, c === ' ' ? '\u00a0' : c));
  ligne.append(h('div', { class: 'ruban' }, lettres));
  const ruban = ligne.firstChild;
  const placer = () => { lettres[pos - 1]?.classList.add('fait'); lettres[pos - 1]?.classList.remove('ici'); if (lettres[pos]) { lettres[pos].classList.add('ici'); ruban.style.transform = `translateX(${-lettres[pos].offsetLeft}px)`; } };
  const arriver = (p) => { if (p.rang.textContent) return; arrives++; p.rang.textContent = arrives === 1 ? '1er' : `${arrives}e`; return arrives; };
  const arretBoucle = boucle((dt) => {
    if (attente > 0) { attente -= dt; depart.textContent = attente > 0 ? Math.ceil(attente) : 'Tape !'; if (attente <= 0) setTimeout(() => depart.remove(), 500); return; }
    for (const p of pilotes) {
      if (p.f) p.x = Math.min(1, p.x + ((base * p.f * 5) / 60 / texte.length) * dt * (0.8 + Math.random() * 0.4));
      p.kart.style.left = `${p.x * 100}%`;
      if (p.f && p.x >= 1) arriver(p);
    }
  });
  const debrancher = ecouter({
    echap: quitter,
    car(c) {
      if (attente > 0 || pos >= texte.length) return;
      const ok = c === texte[pos];
      mesure.noter(texte[pos], ok);
      if (!ok) { son('faux'); lettres[pos].classList.add('rate'); return; }
      son('juste'); pos++; pilotes[0].x = pos / texte.length; placer();
      if (pos === texte.length) {
        monRang = arriver(pilotes[0]);
        pilotes[0].kart.style.left = '100%';
        debrancher();
        attenteFin = setTimeout(() => { stop(); const b = mesure.bilan(); fin({ ...b, score: Math.round([0, 200, 140, 90, 50][monRang] + b.mpm * 2 + b.precision / 2), etoiles: 4 - monRang, message: monRang === 1 ? 'Première place !' : `Tu arrives ${monRang}e sur 4.` }); }, 900);
      }
    },
  });
  let attenteFin;
  const stop = () => { arretBoucle(); debrancher(); clearTimeout(attenteFin); };
  placer();
  return stop;
}

function eclair({ zone, profil, connus, fin, quitter }) {
  const mesure = new Mesure(), t = tableau('Score', 'Mot', 'Vies');
  const mots = melanger(motsPour(connus, profil.age).filter((m) => m.length > 2)).sort((a, b) => Math.round((a.length - b.length) / 2)).filter((_, i, l) => i % Math.max(1, Math.floor(l.length / 12)) === 0).slice(0, 12);
  const carte = h('div', { class: 'eclair-mot' }), info = h('p', { class: 'eclair-info' });
  zone.append(t.el, h('div', { class: 'arene eclair' }, carte, info));
  let i = 0, n = 0, score = 0, vies = 3, propre = true, minuteur, visible = false;
  const montrer = () => {
    t.dire('Score', score); t.dire('Mot', `${Math.min(i + 1, mots.length)}/${mots.length}`); t.dire('Vies', '♥'.repeat(vies) || '0');
    visible = true; info.textContent = 'Regarde bien…';
    dessiner();
    clearTimeout(minuteur);
    minuteur = setTimeout(() => { visible = false; info.textContent = 'À toi, de mémoire !'; dessiner(); }, (900 + mots[i].length * 170) / RYTHME[profil.age]);
  };
  const dessiner = () => carte.replaceChildren(...[...mots[i]].map((c, k) => h('span', { class: k < n ? 'fait' : k === n ? 'ici' : '' }, k < n || visible ? c : '•')));
  const finir = () => { stop(); fin({ ...mesure.bilan(), score, etoiles: etoilesScore(score) }); };
  const debrancher = ecouter({
    echap: quitter,
    car(c) {
      const mot = mots[i], ok = c === mot[n];
      mesure.noter(mot[n], ok);
      if (!ok) {
        son('faux'); vies--; propre = false;
        if (vies <= 0) return finir();
        return montrer(); // on remontre le mot
      }
      son('juste'); n++; dessiner();
      if (n === mot.length) {
        score += mot.length * 4 + (propre ? 12 : 0); son('point');
        i++; n = 0; propre = true;
        if (i === mots.length) { score += vies * 20; return finir(); }
        montrer();
      }
    },
  });
  const stop = () => { clearTimeout(minuteur); debrancher(); };
  montrer();
  return stop;
}

export const JEUX = [
  { id: 'pluie', nom: 'Pluie de lettres', icone: '☔', palier: 1, lancer: pluie, regle: 'Des lettres et des mots tombent du ciel. Tape-les avant qu’ils touchent le sol.' },
  { id: 'fantomes', nom: 'Chasse aux fantômes', icone: '👻', palier: 2, lancer: fantomes, regle: 'Un fantôme se pose sur une touche ? Appuie vite dessus. Tu as 60 secondes.' },
  { id: 'course', nom: 'La grande course', icone: '🏎️', palier: 3, lancer: course, regle: 'Plus tu tapes vite et juste, plus tu avances. Dépasse les trois autres pilotes.' },
  { id: 'eclair', nom: 'Mot éclair', icone: '⚡', palier: 4, lancer: eclair, regle: 'Un mot apparaît puis disparaît. Retape-le de mémoire. Tu as 3 vies.' },
];
