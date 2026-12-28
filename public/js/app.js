// Écrans et navigation.
import { h, api, son, lire, reglages, hasard } from './outils.js';
import { Clavier, chemin, DOIGTS } from './clavier.js';
import { Copie } from './frappe.js';
import { JEUX } from './jeux.js';
import * as P from './parcours.js';

const app = document.getElementById('app');
const AVATARS = ['🦊', '🐼', '🦁', '🐸', '🐧', '🦄', '🐯', '🐨', '🐙', '🦖', '🐺', '🦉', '🐬', '🤖', '👽', '🥷', '🧙', '🧑‍🚀', '🦸', '⚽', '🎸', '🎮', '🛹', '🚀'];
let profil = null, arret = null;
const dansLanceur = window.parent !== window; // affiché dans le lanceur de jeux : c'est lui qui choisit le joueur

function ecran(classe, ...contenu) {
  arret?.(); arret = null;
  document.querySelector('.voile')?.remove();
  app.className = classe;
  app.replaceChildren(...contenu.flat().filter(Boolean));
  scrollTo(0, 0);
}
const bouton = (texte, onclick, classe = '') => h('button', { type: 'button', class: `btn ${classe}`, onclick }, texte);
const etoiles = (n, sur = 3) => h('span', { class: 'etoiles', role: 'img', 'aria-label': `${n} étoile${n > 1 ? 's' : ''} sur ${sur}` }, Array.from({ length: sur }, (_, i) => h('i', { class: i < n ? 'gagnee' : '' }, '★')));
const nb = (x) => String(Math.round(x * 10) / 10).replace('.', ',');
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

function dialogue(contenu, { fermable = true } = {}) {
  const avant = document.activeElement;
  const v = h('div', { class: 'voile' }, h('div', { class: 'dialogue', role: 'dialog', 'aria-modal': 'true' }, contenu));
  const fermer = () => { v.remove(); avant?.focus?.(); };
  if (fermable) {
    v.addEventListener('mousedown', (e) => { if (e.target === v) fermer(); });
    v.addEventListener('keydown', (e) => { if (e.key === 'Escape') fermer(); });
  }
  document.body.append(v);
  (v.querySelector('input') ?? v.querySelector('.principal') ?? v.querySelector('button'))?.focus();
  return fermer;
}
function probleme(e) {
  let fermer;
  fermer = dialogue([h('h2', {}, 'Oups'), h('p', {}, e.message), h('div', { class: 'actions' }, bouton('Fermer', () => fermer(), 'principal'))]);
}
const essayer = (f) => async (...a) => { try { await f(...a); } catch (e) { console.error(e); probleme(e); } };

// ---------- Choix du joueur ----------
const accueil = essayer(async () => {
  if (dansLanceur) return parent.postMessage('joueurs', location.origin);
  const { profils } = await api('profils');
  profil = null;
  ecran('accueil',
    h('header', { class: 'titre' }, h('div', { class: 'logo', 'aria-hidden': 'true' }, [...'AZERTY'].map((c) => h('span', {}, c))),
      h('h1', {}, profils.length ? 'Qui joue ?' : 'Bienvenue ! Crée ton joueur pour commencer.')),
    h('div', { class: 'joueurs' },
      profils.map((p) => h('button', { type: 'button', class: 'joueur', onclick: () => { profil = p; parcours(); } },
        h('span', { class: 'avatar' }, p.avatar), h('b', {}, p.nom), h('span', {}, P.termine(p) ? 'Expert confirmé' : P.palierActuel(p).rang),
        h('span', { class: 'mini' }, `★ ${P.totalEtoiles(p)}`, p.serie > 1 ? `  🔥 ${p.serie} jours` : ''))),
      h('button', { type: 'button', class: 'joueur nouveau', onclick: () => fiche() }, h('span', { class: 'avatar' }, '+'), h('b', {}, 'Nouveau joueur'))),
    profils.length ? h('footer', {}, profils.length > 1 ? bouton('🏆 Classement', () => classement(), 'discret') : null, bouton('Espace parents', () => parents(), 'discret')) : null);
});

function fiche(p = null, apres = null) {
  let avatar = p?.avatar ?? AVATARS[Math.floor(Math.random() * AVATARS.length)], age = p?.age ?? 'moyen';
  const nom = h('input', { id: 'nom', maxlength: 20, autocomplete: 'off', required: true, value: p?.nom ?? '' });
  const erreur = h('p', { class: 'erreur', role: 'alert' });
  const choix = (options, actuel, change, classe) => {
    const g = h('div', { class: classe });
    for (const [v, t] of options) g.append(h('button', { type: 'button', 'aria-pressed': String(v === actuel), onclick: (e) => { g.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); change(v); } }, t));
    return g;
  };
  let fermer;
  const formulaire = h('form', { onsubmit: async (e) => {
    e.preventDefault();
    try {
      const r = await api(p ? 'modifier' : 'creer', { id: p?.id, nom: nom.value, avatar, age });
      fermer();
      if (apres) return apres(r.profil);
      profil = r.profil;
      parcours();
    } catch (x) { erreur.textContent = x.message; }
  } },
    h('h2', {}, p ? 'Paramètres du joueur' : 'Nouveau joueur'),
    h('label', { for: 'nom' }, 'Prénom ou surnom'), nom,
    h('p', { class: 'etiquette' }, 'Âge'), choix(Object.entries(P.AGES).map(([k, a]) => [k, a.nom]), age, (v) => (age = v), 'choix-age'),
    h('p', { class: 'etiquette' }, 'Personnage'), choix(AVATARS.map((a) => [a, a]), avatar, (v) => (avatar = v), 'choix-avatar'),
    erreur,
    h('div', { class: 'actions' }, bouton('Annuler', () => fermer(), 'discret'), h('button', { class: 'btn principal' }, p ? 'Enregistrer' : "C'est parti")));
  fermer = dialogue(formulaire);
}

// ---------- Cadre commun ----------
function entete(actif) {
  const n = P.niveau(+profil.xp);
  const lien = (id, texte, f) => h('button', { type: 'button', 'aria-current': actif === id ? 'page' : null, onclick: f }, texte);
  const sonBtn = h('button', { type: 'button', class: 'rond', title: 'Son', 'aria-label': 'Son', 'aria-pressed': String(reglages.son), onclick: () => { reglages.son = !reglages.son; sonBtn.textContent = reglages.son ? '🔊' : '🔇'; sonBtn.setAttribute('aria-pressed', String(reglages.son)); } }, reglages.son ? '🔊' : '🔇');
  return h('header', { class: 'barre' },
    h('button', { type: 'button', class: 'moi', title: 'Changer de joueur', onclick: accueil }, h('span', { class: 'avatar' }, profil.avatar),
      h('span', {}, h('b', {}, profil.nom), h('span', { class: 'niveau' }, `Niveau ${n.n}`, h('span', { class: 'jauge', title: `Encore ${n.reste} points avant le niveau ${n.n + 1}` }, h('i', { style: `width:${n.part * 100}%` }))))),
    h('nav', {}, lien('parcours', 'Parcours', parcours), lien('jeux', 'Jeux', jeux), lien('classement', 'Classement', () => classement()), lien('carnet', 'Mon carnet', carnet)),
    h('div', { class: 'compteurs' }, h('span', { title: 'Étoiles gagnées' }, `★ ${P.totalEtoiles(profil)}`), h('span', { title: 'Jours de suite' }, `🔥 ${profil.serie}`), sonBtn,
      h('button', { type: 'button', class: 'rond', title: 'Paramètres : nom, personnage, âge', 'aria-label': 'Paramètres', onclick: () => fiche(profil, (p) => { profil = p; parcours(); }) }, '⚙️')));
}

// ---------- Parcours ----------
function parcours() {
  const suite = P.prochaineLecon(profil), actuel = P.palierActuel(profil);
  const defiFait = !!profil.meilleurs[`defi:${profil.aujourdhui}`];
  const objectifFait = P.termine(profil);
  ecran('page', entete('parcours'),
    h('section', { class: 'suite' },
      h('div', {}, h('p', { class: 'sur' }, objectifFait ? 'Tu as atteint le sommet. Vise les 3 étoiles partout !' : `Palier ${actuel.n} sur 10 : ${actuel.rang}`),
        h('h1', {}, suite.titre), h('p', {}, actuel.but)),
      bouton(profil.historique.length ? 'Continuer' : 'Commencer', () => preparer(suite), 'principal grand')),
    h('div', { class: 'duo' },
      h('button', { type: 'button', class: 'carte', onclick: defiDuJour }, h('span', { class: 'ico' }, defiFait ? '✅' : '📅'), h('span', {}, h('b', {}, 'Défi du jour'), h('span', {}, defiFait ? `Fait ! Ton score : ${profil.meilleurs[`defi:${profil.aujourdhui}`].score}` : 'Une minute pour taper le plus possible'))),
      h('button', { type: 'button', class: 'carte', onclick: surMesure }, h('span', { class: 'ico' }, '🎯'), h('span', {}, h('b', {}, 'Entraînement sur mesure'), h('span', {}, P.touchesFaibles(profil).length ? `Tes touches à travailler : ${P.touchesFaibles(profil).map((t) => t.touche.toUpperCase()).join('  ')}` : 'Une révision de ce que tu connais')))),
    h('ol', { class: 'chemin' }, P.PALIERS.map((p) => {
      const ouvert = P.palierOuvert(profil, p.n), gagne = P.etoilesDe(profil, `${p.n}-defi`) > 0;
      const total = p.lecons.reduce((s, l) => s + P.etoilesDe(profil, l.id), 0);
      return h('li', { class: `palier p${p.n}` + (ouvert ? '' : ' ferme') + (p === actuel ? ' actuel' : '') },
        h('div', { class: 'ile', 'aria-hidden': 'true' }, ouvert ? p.icone : '🔒'),
        h('div', { class: 'corps' },
          h('h2', {}, `${p.n}. ${p.nom}`, h('small', {}, p.but)),
          ouvert ? h('div', { class: 'lecons' }, p.lecons.map((l) => {
            const dispo = P.leconOuverte(profil, l), e = P.etoilesDe(profil, l.id);
            return h('button', { type: 'button', class: 'lecon' + (l.defi ? ' defi' : '') + (l === suite ? ' suivante' : '') + (e ? ' reussie' : ''), disabled: !dispo, onclick: () => preparer(l) }, h('b', {}, l.titre), etoiles(e));
          })) : h('p', { class: 'verrou' }, `Réussis le défi du palier ${p.n - 1} pour entrer.`)),
        h('div', { class: 'ami', title: gagne ? p.ami[1] : 'Un ami à délivrer' }, gagne ? p.ami[0] : '❔', h('span', {}, ouvert ? `★ ${total}/${p.lecons.length * 3}` : '')));
    })));
  if (actuel.n > 2) document.querySelector('.actuel')?.scrollIntoView({ block: 'center' });
}

// ---------- Leçon ----------
function conseil(l) {
  if (l.palier.n === 4 && l.genre === 'noms') return `Pour une majuscule, garde Maj enfoncée avec l'auriculaire de l'autre main. Ici, c'est Maj à ${l.rangDans === 0 ? 'droite' : 'gauche'}.`;
  if (l.palier.n === 6 && l.genre === 'touches' && l.titre !== 'Le tiret') return 'Les chiffres sont en haut du clavier. Garde Maj enfoncée pour les taper.';
  if (l.palier.n === 7 && l.nouvelles) return "Tape d'abord l'accent (rien ne s'affiche, c'est normal), puis la voyelle." + (l.nouvelles.includes('ë') ? ' Pour le tréma, il faut aussi Maj.' : '');
  if (l.nouvelles.includes('@')) return 'Garde Alt Gr enfoncé avec le pouce droit, puis appuie sur la touche.';
  if (l.id === '1-1') return 'Pose tes index sur F et J : une petite barre en relief aide à les trouver sans regarder. Les autres doigts se posent juste à côté.';
  if (l.cache) return 'Le clavier est caché. Fais confiance à tes doigts !';
  if (l.defi) return "Si tu réussis, le palier suivant s'ouvre. Tu peux tenter ce défi quand tu veux.";
  if (l.nouvelles) return 'Après chaque touche, ramène ton doigt sur la rangée du milieu.';
  return 'Regarde le texte, pas tes mains. Mieux vaut aller lentement et sans faute.';
}

function preparer(l) {
  arret?.(); arret = null;
  const o = P.objectifs(l, profil.age), neuves = /[A-Z]/.test(l.nouvelles) ? [] : [...l.nouvelles], texte = conseil(l);
  let fermer;
  fermer = dialogue([
    h('p', { class: 'sur' }, `${l.palier.icone} ${l.palier.nom}`), h('h2', {}, l.titre),
    neuves.length ? h('div', { class: 'neuves' }, neuves.map((c) => { const e = chemin(c).at(-1); return h('div', {}, h('span', { class: `cap d-${e.doigt}` }, /[a-z]/.test(c) ? c.toUpperCase() : c), h('span', {}, DOIGTS[e.doigt].nom)); })) : null,
    h('p', { class: 'conseil' }, texte),
    h('ul', { class: 'objectifs' }, o.map((x, i) => h('li', {}, etoiles(i + 1), h('span', {}, `${x.p} % de précision` + (x.v ? ` et ${x.v} mots/min` : ''))))),
    h('div', { class: 'actions' }, bouton('🔊 Écouter', () => lire(`${l.titre}. ${texte}`), 'discret'), bouton('Retour', () => { fermer(); parcours(); }, 'discret'), bouton('Je suis prêt', () => { fermer(); jouerLecon(l); }, 'principal'))]);
}

function atelier({ titre, texte, cache = false, quitter, surFin, chrono = 0 }) {
  const clavier = new Clavier();
  const jauge = h('i'), vit = h('b', {}, '0'), prec = h('b', {}, '100 %'), temps = h('b', {}, String(chrono));
  let reste = chrono, minuteur, fini = false;
  const copie = new Copie(texte, {
    clavier: cache ? null : clavier, surEchap: quitter,
    surChange: (part) => {
      jauge.style.width = `${part * 100}%`;
      vit.textContent = copie.mesure.ms > 1500 ? Math.round(copie.mesure.mpm) : 0; prec.textContent = `${Math.round(copie.mesure.precision)} %`;
      if (chrono && !minuteur && copie.pos > 0) minuteur = setInterval(() => { temps.textContent = --reste; if (reste <= 0) terminer(copie.mesure.bilan()); }, 1000);
    },
    surFin: (b) => terminer(b),
  });
  const terminer = (b) => { if (fini) return; fini = true; clearInterval(minuteur); copie.arreter(); surFin(b, copie); };
  const aide = h('div', { class: 'zone-clavier' }, copie.aide, clavier.el);
  const visible = () => aide.classList.toggle('cache', cache || !reglages.clavier);
  visible();
  const bascule = cache ? null : bouton(reglages.clavier ? 'Cacher le clavier' : 'Montrer le clavier', (e) => { reglages.clavier = !reglages.clavier; visible(); e.currentTarget.textContent = reglages.clavier ? 'Cacher le clavier' : 'Montrer le clavier'; }, 'discret');
  ecran('atelier',
    h('header', { class: 'barre-atelier' }, bouton('← Quitter', quitter, 'discret'), h('h1', {}, titre),
      h('div', { class: 'mesures' }, chrono ? h('span', {}, temps, ' s') : null, h('span', {}, vit, ' mots/min'), h('span', {}, prec)), bascule),
    h('div', { class: 'avancee' }, jauge), copie.el, aide);
  arret = () => { fini = true; clearInterval(minuteur); copie.arreter(); };
  copie.demarrer();
}

function jouerLecon(l) {
  atelier({
    titre: l.titre, texte: P.exercice(l, profil.age), cache: l.cache, quitter: parcours,
    surFin: essayer(async (b) => {
      const n = P.noter(l, profil.age, b.precision, b.mpm);
      const avant = profil, r = await enregistrer({ type: 'lecon', ref: l.id, etoiles: n, ...b });
      const libere = l.defi && n > 0 && !P.etoilesDe(avant, l.id);
      const o = P.objectifs(l, profil.age), prochain = o[n];
      const suite = P.LECONS[P.LECONS.indexOf(l) + 1];
      resultat({
        titre: libere ? (l.palier.n === 10 ? 'Tu es Expert !' : 'Palier réussi !') : ['Presque !', 'Réussi !', 'Très bien !', 'Parfait !'][n],
        n, b, xp: r.xp, avant,
        extra: [libere ? h('p', { class: 'libere' }, h('span', {}, l.palier.ami[0]), `${l.palier.ami[1]} rejoint ton équipe.`) : null,
          prochain ? h('p', {}, `Pour ${n ? `la ${n + 1}e étoile` : 'réussir'} : ${prochain.p} % de précision` + (prochain.v ? ` et ${prochain.v} mots/min.` : '.')) : null],
        rejouer: () => jouerLecon(l),
        suivant: n && suite && P.leconOuverte(profil, suite) ? ['Leçon suivante', () => preparer(suite)] : null,
      });
    }),
  });
}

const surMesure = () => atelier({
  titre: 'Entraînement sur mesure', texte: P.exerciceSurMesure(profil), quitter: parcours,
  surFin: essayer(async (b) => {
    const avant = profil, r = await enregistrer({ type: 'libre', ref: 'mesure', ...b });
    resultat({ titre: 'Bien travaillé !', b, xp: r.xp, avant, rejouer: surMesure });
  }),
});

const defiDuJour = () => atelier({
  titre: 'Défi du jour', chrono: 60, quitter: parcours,
  texte: P.exerciceSurMesure(profil, hasard(profil.aujourdhui + profil.id), 9),
  surFin: essayer(async (b, copie) => {
    const score = Math.max(0, copie.mesure.justes - 2 * copie.mesure.erreurs);
    const avant = profil, r = await enregistrer({ type: 'defi', ref: 'jour', score, ...b });
    resultat({ titre: 'Temps écoulé !', b, score, xp: r.xp, avant, rejouer: defiDuJour, extra: [h('p', {}, `Série en cours : ${pluriel(profil.serie, 'jour')} 🔥`)] });
  }),
});

async function enregistrer(donnees) {
  const r = await api('resultat', { id: profil.id, ...donnees });
  profil = r.profil;
  return r;
}

function resultat({ titre, n, b, score, xp, avant, extra = [], rejouer, suivant, retour = parcours }) {
  const deja = new Set(P.badgesDe(avant)), nouveaux = P.badgesDe(profil).filter((x) => !deja.has(x));
  const monte = P.niveau(+profil.xp).n > P.niveau(+avant.xp).n;
  const rates = b.touches.filter((t) => t[2] > 0 && t[0] !== ' ').sort((x, y) => y[2] - x[2]).slice(0, 4);
  son(n === 0 ? 'perdu' : 'victoire');
  const cont = h('div', { class: 'bilan' },
    n !== undefined ? h('div', { class: 'grandes' }, etoiles(n)) : null, h('h1', {}, titre),
    h('div', { class: 'chiffres' },
      score !== undefined ? h('div', {}, h('b', {}, score), 'points') : null,
      h('div', {}, h('b', {}, nb(b.mpm)), 'mots/min'), h('div', {}, h('b', {}, `${nb(b.precision)} %`), 'précision'), h('div', {}, h('b', {}, `+${xp}`), 'expérience')),
    extra, rates.length ? h('p', { class: 'rates' }, 'À revoir : ', rates.map((t) => h('span', { class: `cap petit d-${chemin(t[0]).at(-1).doigt}` }, t[0].toUpperCase()))) : null,
    monte ? h('p', { class: 'annonce' }, `Tu passes au niveau ${P.niveau(+profil.xp).n} !`) : null,
    nouveaux.map((x) => h('p', { class: 'annonce' }, `${x[0]} Nouveau badge : ${x[1]}`)),
    h('div', { class: 'actions' }, bouton('Retour', retour, 'discret'), bouton('Rejouer', rejouer, suivant ? '' : 'principal'), suivant ? bouton(suivant[0], suivant[1], 'principal') : null));
  ecran('fin', cont, n === undefined || n > 0 ? confettis() : null);
  // Petit délai : les dernières frappes ne doivent pas valider un bouton.
  setTimeout(() => cont.querySelector('.principal')?.focus(), 600);
}
const confettis = () => h('div', { class: 'confettis', 'aria-hidden': 'true' }, Array.from({ length: 36 }, (_, i) => h('i', { style: `left:${Math.random() * 100}%;animation-delay:${Math.random() * 0.9}s;--c:var(--f${(i % 8) + 1})` })));

// ---------- Jeux ----------
function jeux() {
  const n = P.palierActuel(profil).n;
  ecran('page', entete('jeux'), h('h1', { class: 'titre-page' }, 'Les jeux'),
    h('div', { class: 'jeux' }, JEUX.map((j) => {
      const m = profil.meilleurs[`jeu:${j.id}`], ouvert = n >= j.palier;
      return h('button', { type: 'button', class: `jeu j-${j.id}`, disabled: !ouvert, onclick: () => lancerJeu(j) },
        h('span', { class: 'ico' }, ouvert ? j.icone : '🔒'), h('b', {}, j.nom), h('span', {}, ouvert ? j.regle : `S'ouvre au palier ${j.palier} du parcours.`),
        ouvert ? h('span', { class: 'record' }, m ? `Ton record : ${m.score}` : 'Pas encore joué') : null);
    })));
}
function lancerJeu(j) {
  const zone = h('div', { class: `jeu-zone z-${j.id}` });
  ecran('atelier', h('header', { class: 'barre-atelier' }, bouton('← Quitter', jeux, 'discret'), h('h1', {}, j.nom)), h('p', { class: 'regle' }, j.regle), zone);
  arret = j.lancer({
    zone, profil, connus: P.connusPar(profil), quitter: jeux,
    fin: essayer(async ({ message, ...b }) => {
      const record = +(profil.meilleurs[`jeu:${j.id}`]?.score ?? 0), avant = profil;
      const r = await enregistrer({ type: 'jeu', ref: j.id, ...b });
      resultat({ titre: b.score > record && record ? 'Nouveau record !' : message ?? 'Partie terminée', n: undefined, b, score: b.score, xp: r.xp, avant, rejouer: () => lancerJeu(j), retour: jeux, extra: [record ? h('p', {}, `Record précédent : ${record}`) : null] });
    }),
  });
}

// ---------- Classement ----------
const classement = essayer(async (choix = 0) => {
  const { profils } = await api('profils');
  const [, valeur, ecrire, brut] = P.CLASSEMENTS[choix], tous = P.classer(profils, valeur);
  const podium = tous.filter((x) => x.rang).slice(0, 3), reste = tous.slice(podium.length);
  const moi = (x) => (x.p.id === profil?.id ? ' moi-meme' : ''), ordinal = (n) => (n === 1 ? '1er' : `${n}e`);
  ecran('page', profil ? entete('classement') : h('header', { class: 'barre' }, bouton('← Joueurs', accueil, 'discret')),
    h('h1', { class: 'titre-page' }, 'Classement'),
    h('div', { class: 'onglets' }, P.CLASSEMENTS.map(([nom], i) => h('button', { type: 'button', 'aria-pressed': String(i === choix), onclick: () => classement(i) }, nom))),
    h('p', { class: 'regle-classement' }, brut ? "Points pondérés selon l'âge : le résultat est comparé à ce qui est demandé à chaque tranche d'âge." : "Les objectifs dépendent de l'âge : tout le monde a les mêmes chances."),
    podium.length ? h('div', { class: 'podium' }, [podium[1], podium[0], podium[2]].filter(Boolean).map((x) => h('div', { class: `marche rang${x.rang}${moi(x)}` },
      h('span', { class: 'avatar' }, x.p.avatar), h('b', {}, x.p.nom), h('small', {}, P.AGES[x.p.age].nom), h('div', {}, ecrire(x.v)), brut ? h('small', {}, brut(x.p)) : null, h('div', { class: 'bloc-rang' }, ordinal(x.rang)))))
      : h('p', { class: 'vide' }, 'Personne n’a encore joué. La première place est libre !'),
    h('ol', { class: 'rangs' }, reste.map((x) => h('li', { class: moi(x).trim() }, h('span', { class: 'place' }, x.rang ? ordinal(x.rang) : '–'), h('span', { class: 'avatar' }, x.p.avatar), h('span', {}, h('b', {}, x.p.nom), ' ', h('small', {}, P.AGES[x.p.age].nom)), h('span', { class: 'points' }, x.rang ? [ecrire(x.v), brut ? h('small', {}, ` (${brut(x.p)})`) : null] : 'pas encore joué')))));
});

// ---------- Carnet et parents ----------
function courbe(p) {
  const pts = p.historique.filter((x) => x.type === 'lecon' && +x.mpm > 0).slice(-30);
  if (pts.length < 2) return h('p', { class: 'vide' }, 'La courbe apparaîtra après deux leçons.');
  const max = Math.ceil(Math.max(10, ...pts.map((x) => +x.mpm)) / 10) * 10, X = (i) => 34 + (i * 550) / (pts.length - 1), Y = (v) => 150 - (v / max) * 130;
  const s = (tag, a, t) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in a) e.setAttribute(k, a[k]); if (t !== undefined) e.textContent = t; return e; };
  const svg = s('svg', { viewBox: '0 0 600 165', class: 'courbe', role: 'img', 'aria-label': `Vitesse sur les ${pts.length} dernières leçons, de ${nb(pts[0].mpm)} à ${nb(pts.at(-1).mpm)} mots par minute` });
  for (const v of [0, max / 2, max]) svg.append(s('line', { x1: 34, x2: 590, y1: Y(v), y2: Y(v), class: 'grille' }), s('text', { x: 28, y: Y(v) + 4, 'text-anchor': 'end' }, v));
  svg.append(s('polyline', { points: pts.map((x, i) => `${X(i)},${Y(x.mpm)}`).join(' ') }));
  pts.forEach((x, i) => { const c = s('circle', { cx: X(i), cy: Y(x.mpm), r: 4.5 }); c.append(s('title', {}, `${P.lecon(x.ref)?.titre ?? x.ref}, ${x.fait_le.slice(8, 10)}/${x.fait_le.slice(5, 7)} : ${nb(x.mpm)} mots/min, ${nb(x.precision)} %`)); svg.append(c); });
  return svg;
}
function statistiques(p) {
  const l = p.historique.filter((x) => x.type === 'lecon' && +x.mpm > 0).slice(-10), moy = (k) => (l.length ? nb(l.reduce((s, x) => s + +x[k], 0) / l.length) : '–');
  const min = Math.round(p.duree / 60);
  return h('div', { class: 'chiffres' }, [[moy('mpm'), 'mots/min en ce moment'], [l.length ? `${moy('precision')} %` : '–', 'précision en ce moment'], [min >= 60 ? `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}` : `${min} min`, 'de frappe'], [`${P.totalEtoiles(p)}/${P.LECONS.length * 3}`, 'étoiles']].map(([v, t]) => h('div', {}, h('b', {}, v), t)));
}
const faibles = (p) => { const f = P.touchesFaibles(p, 8); return f.length ? h('div', { class: 'rates' }, f.map((t) => h('span', { class: `cap petit d-${chemin(t.touche)?.at(-1).doigt}`, title: `${t.erreurs} erreurs pour ${t.frappes} frappes` }, t.touche.toUpperCase()))) : h('p', { class: 'vide' }, 'Aucune touche ne pose problème pour le moment.'); };

function carnet() {
  const gagnes = new Set(P.badgesDe(profil));
  ecran('page', entete('carnet'), h('h1', { class: 'titre-page' }, 'Mon carnet'),
    h('section', { class: 'bloc' }, h('h2', {}, 'Mes progrès'), statistiques(profil), h('h3', {}, 'Ma vitesse (mots par minute)'), courbe(profil), h('h3', {}, 'Mes touches à travailler'), faibles(profil)),
    h('section', { class: 'bloc' }, h('h2', {}, 'Mon équipe'), h('div', { class: 'equipe' }, P.PALIERS.map((p) => { const ok = P.etoilesDe(profil, `${p.n}-defi`) > 0; return h('div', { class: ok ? '' : 'absent' }, h('span', {}, ok ? p.ami[0] : '❔'), ok ? p.ami[1] : p.nom); }))),
    h('section', { class: 'bloc' }, h('h2', {}, `Mes badges (${gagnes.size}/${P.BADGES.length})`), h('div', { class: 'badges' }, P.BADGES.map((b) => h('div', { class: gagnes.has(b) ? '' : 'absent' }, h('span', {}, b[0]), h('b', {}, b[1]), h('small', {}, b[2]))))),
    h('div', { class: 'actions gauche' }, bouton('Changer mon nom ou mon personnage', () => fiche(profil, (p) => { profil = p; carnet(); }))));
}

const parents = essayer(async () => {
  const { profils } = await api('profils');
  ecran('page', h('header', { class: 'barre' }, bouton('← Joueurs', accueil, 'discret'), h('h1', {}, 'Espace parents')),
    profils.map((p) => h('section', { class: 'bloc enfant' },
      h('h2', {}, `${p.avatar} ${p.nom}`, h('small', {}, `${P.AGES[p.age].nom}, palier ${P.palierActuel(p).n} sur 10 (${P.palierActuel(p).rang})` + (p.historique.length ? `, dernière partie le ${p.historique.at(-1).fait_le.slice(0, 10).split('-').reverse().join('/')}` : ', pas encore joué'))),
      statistiques(p), h('h3', {}, 'Vitesse des dernières leçons (mots par minute)'), courbe(p), h('h3', {}, 'Touches à travailler'), faibles(p),
      h('div', { class: 'actions gauche' }, bouton('Modifier', () => fiche(p, parents)), bouton('Supprimer', () => supprimer(p), 'discret danger')))));
});
function supprimer(p) {
  let fermer;
  const nom = h('input', { id: 'conf', autocomplete: 'off' }), erreur = h('p', { class: 'erreur', role: 'alert' });
  fermer = dialogue(h('form', { onsubmit: async (e) => { e.preventDefault(); try { await api('supprimer', { id: p.id, nom: nom.value }); fermer(); parents(); } catch (x) { erreur.textContent = x.message; } } },
    h('h2', {}, `Supprimer ${p.nom} ?`), h('p', {}, 'Toute sa progression sera effacée.'), h('label', { for: 'conf' }, `Écris « ${p.nom} » pour confirmer`), nom, erreur,
    h('div', { class: 'actions' }, bouton('Annuler', () => fermer(), 'discret'), h('button', { class: 'btn danger' }, 'Supprimer'))));
}

if (dansLanceur) essayer(async () => { profil = (await api('moi')).profil; parcours(); })();
else accueil();
