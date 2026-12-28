// Le parcours : 10 paliers, leurs leçons, les objectifs, les badges, et la fabrication des exercices.
import { MOTS, PRENOMS, PHRASES, TEXTES } from './mots.js';
import { tirer, melanger } from './outils.js';

// vitesse : exigence en mots par minute ; rythme : allure des jeux. Les deux servent aussi à pondérer le classement.
// (rythme : garder les mêmes valeurs dans AGES de api.php)
export const AGES = {
  petit: { nom: '6-8 ans', vitesse: 0.6, rythme: 0.6, precision: 80, taille: 45, motMax: 6, phraseMax: 45, course: 8, textes: 'petit' },
  moyen: { nom: '9-11 ans', vitesse: 1, rythme: 1, precision: 85, taille: 85, motMax: 9, phraseMax: 70, course: 14, textes: 'moyen' },
  grand: { nom: '12-15 ans', vitesse: 1.45, rythme: 1.5, precision: 88, taille: 130, motMax: 30, phraseMax: 200, course: 24, textes: 'grand' },
  jeune: { nom: '16-17 ans', vitesse: 1.7, rythme: 1.7, precision: 88, taille: 145, motMax: 30, phraseMax: 200, course: 26, textes: 'grand' },
  adulte: { nom: 'Adulte', vitesse: 1.9, rythme: 1.85, precision: 90, taille: 160, motMax: 30, phraseMax: 200, course: 28, textes: 'grand' },
  senior: { nom: '60 ans et plus', vitesse: 1.5, rythme: 1.3, precision: 88, taille: 130, motMax: 30, phraseMax: 200, course: 22, textes: 'grand' },
};

const MAJ_GAUCHE = 'AZERTQSDFGWXCVB', MAJ_DROITE = 'YUIOPHJKLMN';

// objectif : mots par minute visés pour 9-11 ans, ajusté selon l'âge.
const L = (titre, genre, nouvelles = '', plus = {}) => ({ titre, genre, nouvelles, ...plus });
export const PALIERS = [
  { nom: 'La plage', rang: 'Débutant', icone: '🏖️', ami: ['🦀', 'Pince le crabe'], but: 'La rangée de repos', objectif: 7, lecons: [
    L('F et J', 'touches', 'fj'), L('D et K', 'touches', 'dk'), L('S et L', 'touches', 'sl'), L('Q et M', 'touches', 'qm'), L('G et H', 'touches', 'gh'), L('Toute la rangée', 'touches')] },
  { nom: 'La falaise', rang: 'Explorateur', icone: '🧗', ami: ['🦅', "Plume l'aigle"], but: 'La rangée du haut', objectif: 9, lecons: [
    L('E et I', 'touches', 'ei'), L('R et U', 'touches', 'ru'), L('A et P', 'touches', 'ap'), L('T et Y', 'touches', 'ty'), L('Z et O', 'touches', 'zo'), L('Premiers mots', 'mots')] },
  { nom: 'La grotte', rang: 'Aventurier', icone: '🕯️', ami: ['🦇', 'Écho la chauve-souris'], but: 'La rangée du bas', objectif: 11, lecons: [
    L('V et N', 'touches', 'vn'), L('C et B', 'touches', 'cb'), L('W et X', 'touches', 'wx'), L('La virgule et !', 'touches', ',!'), L('; et :', 'touches', ';:'), L("Tout l'alphabet", 'mots')] },
  { nom: 'Le phare', rang: 'Navigateur', icone: '🗼', ami: ['🐳', 'Bulle la baleine'], but: 'Les majuscules et le point', objectif: 12, lecons: [
    L('Majuscules, main gauche', 'noms', MAJ_GAUCHE), L('Majuscules, main droite', 'noms', MAJ_DROITE), L('Le point et ?', 'touches', '.?'), L('Premières phrases', 'phrases')] },
  { nom: 'La forêt', rang: 'Éclaireur', icone: '🌲', ami: ['🦊', 'Rouky le renard'], but: 'Les accents', objectif: 13, lecons: [
    L('É et È', 'touches', 'éè'), L('À et Ç', 'touches', 'àç'), L("Ù et l'apostrophe", 'touches', "ù'"), L('Mots accentués', 'mots', '', { avec: 'éèàçù' }), L('Phrases accentuées', 'phrases', '', { avec: 'éèàçù' })] },
  { nom: 'Le port', rang: 'Capitaine', icone: '⚓', ami: ['🐙', 'Octo la pieuvre'], but: 'Les chiffres', objectif: 12, lecons: [
    L('1, 2, 3', 'touches', '123'), L('4, 5, 6', 'touches', '456'), L('7, 8, 9, 0', 'touches', '7890'), L('Le tiret', 'touches', '-'), L('Chiffres et mots', 'nombres')] },
  { nom: 'Le volcan', rang: 'Dompteur de volcans', icone: '🌋', ami: ['🦎', 'Braise la salamandre'], but: "L'accent circonflexe et le tréma", objectif: 14, lecons: [
    L('Ê et Â', 'touches', 'êâ'), L('Î, Ô et Û', 'touches', 'îôû'), L('Ë et Ï', 'touches', 'ëï'), L('Mots à chapeau', 'mots', '', { avec: 'êâîôûëï' }), L('Phrases à chapeau', 'phrases', '', { avec: 'êâîôûëï' })] },
  { nom: 'Le village', rang: 'Conteur', icone: '🏘️', ami: ['🦜', 'Bavard le perroquet'], but: 'Des phrases complètes', objectif: 18, lecons: [
    L('Guillemets et parenthèses', 'touches', '"()'), L('Dialogues', 'phrases', '', { avec: '"(:' }), L('Phrases variées', 'phrases'), L('Mots en vitesse', 'mots', '', { bonus: 1.15 })] },
  { nom: 'La bibliothèque', rang: 'Maître des mots', icone: '📚', ami: ['🦉', 'Athéna la chouette'], but: 'De vrais textes', objectif: 23, lecons: [
    L('Première histoire', 'texte', '', { n: 0 }), L('Deuxième histoire', 'texte', '', { n: 1 }), L('Troisième histoire', 'texte', '', { n: 2 }), L('Quatrième histoire', 'texte', '', { n: 3 })] },
  { nom: 'Le sommet', rang: 'Expert', icone: '🏔️', ami: ['🐉', 'Typhon le dragon'], but: 'Vitesse et clavier caché', objectif: 30, lecons: [
    L('@ et #', 'touches', '@#'), L('Mots sans clavier', 'mots', '', { cache: true }), L('Phrases sans clavier', 'phrases', '', { cache: true }), L('Sprint', 'mots', '', { bonus: 1.2, cache: true }), L('Histoire sans clavier', 'texte', '', { n: 1, cache: true })] },
];

const DEFIS = ['touches', 'mots', 'mots', 'phrases', 'phrases', 'nombres', 'phrases', 'phrases', 'texte', 'texte'];
let acquis = ' ';
PALIERS.forEach((p, i) => {
  p.n = i + 1;
  p.lecons.push(L(`Défi : ${p.nom}`, DEFIS[i], '', { defi: true, n: i === 9 ? 3 : 2, cache: i === 9 }));
  p.lecons.forEach((l, j) => {
    acquis += l.nouvelles;
    Object.assign(l, { id: l.defi ? `${p.n}-defi` : `${p.n}-${j + 1}`, palier: p, connus: acquis, rangDans: j });
  });
});
export const LECONS = PALIERS.flatMap((p) => p.lecons);
export const lecon = (id) => LECONS.find((l) => l.id === id);

// ---------- Avancement ----------
export const etoilesDe = (profil, id) => profil.meilleurs[`lecon:${id}`]?.etoiles ?? 0;
export const palierOuvert = (profil, n) => n === 1 || etoilesDe(profil, `${n - 1}-defi`) > 0;
export function leconOuverte(profil, l) {
  if (!palierOuvert(profil, l.palier.n)) return false;
  return l.defi || l.rangDans === 0 || etoilesDe(profil, l.palier.lecons[l.rangDans - 1].id) > 0; // le défi se tente quand on veut
}
export const palierActuel = (profil) => PALIERS.findLast((p) => palierOuvert(profil, p.n));
export const termine = (profil) => etoilesDe(profil, '10-defi') > 0;
export const totalEtoiles = (profil) => LECONS.reduce((s, l) => s + etoilesDe(profil, l.id), 0);
export function prochaineLecon(profil) {
  const p = palierActuel(profil);
  return p.lecons.find((l) => !etoilesDe(profil, l.id)) ?? p.lecons.at(-1);
}
/** Touches déjà vues, pour les jeux. Au tout début, au moins F, J, D et K. */
export function connusPar(profil) {
  const p = palierActuel(profil);
  let c = p.n > 1 ? PALIERS[p.n - 2].lecons.at(-1).connus : LECONS[1].connus;
  for (const l of p.lecons) if (etoilesDe(profil, l.id)) c = l.connus.length > c.length ? l.connus : c;
  return c;
}
export function niveau(xp) {
  const n = Math.floor(Math.sqrt(xp / 40)) + 1;
  const bas = 40 * (n - 1) ** 2, haut = 40 * n ** 2;
  return { n, part: (xp - bas) / (haut - bas), reste: haut - xp };
}

// ---------- Objectifs ----------
export function objectifs(l, age) {
  const a = AGES[age];
  const v = Math.max(3, Math.round(l.palier.objectif * a.vitesse * (l.bonus ?? 1)));
  return l.defi
    ? [{ p: a.precision + 5, v }, { p: 95, v: Math.round(v * 1.2) }, { p: 97, v: Math.round(v * 1.45) }]
    : [{ p: a.precision, v: 0 }, { p: 92, v }, { p: 96, v: Math.round(v * 1.3) }];
}
export const noter = (l, age, precision, mpm) => objectifs(l, age).filter((o) => precision >= o.p && mpm >= o.v).length;

// ---------- Fabrication des exercices ----------
const tapable = (t, connus) => [...t].every((c) => connus.includes(c));
export const motsPour = (connus, age, avec = '') => MOTS.filter((m) => m.length <= AGES[age].motMax && tapable(m, connus) && (!avec || [...avec].some((c) => m.includes(c))));

function remplir(source, taille, rnd) {
  const r = [];
  let n = 0, sac = [];
  while (n < taille) {
    if (!sac.length) sac = melanger(source, rnd);
    let x = sac.pop();
    if (x === r.at(-1) && sac.length) x = sac.pop();
    r.push(x);
    n += x.length + 1;
  }
  return r.join(' ');
}
function groupes(nouvelles, connus, taille, rnd) {
  const toutes = [...connus].filter((c) => c !== ' ' && !/[A-Z]/.test(c)), neuves = [...nouvelles];
  const r = [];
  if (neuves.length) {
    for (const c of neuves) r.push(c.repeat(3));
    for (let i = 0; i < neuves.length; i++) r.push(neuves[i] + neuves[(i + 1) % neuves.length] + neuves[i]);
  }
  while (r.join(' ').length < taille) {
    const n = 2 + Math.floor(rnd() * 3);
    r.push(Array.from({ length: n }, () => (neuves.length && rnd() < 0.55 ? tirer(neuves, rnd) : tirer(toutes, rnd))).join(''));
  }
  return r.join(' ');
}

export function exercice(l, age, rnd = Math.random) {
  const a = AGES[age], taille = Math.round(a.taille * (l.defi ? 1.4 : 1)), { connus } = l;
  if (l.genre === 'texte') return TEXTES[a.textes][l.n][1];
  if (l.genre === 'phrases') {
    let p = PHRASES.filter((x) => x.length <= a.phraseMax && tapable(x, connus));
    const cible = l.avec ?? (l.defi && l.palier.n === 5 ? 'éèàçù' : l.defi && l.palier.n === 7 ? 'êâîôûëï' : '');
    if (cible) p = p.filter((x) => [...cible].some((c) => x.includes(c)));
    return remplir(p, taille, rnd);
  }
  if (l.genre === 'noms') return remplir(PRENOMS.filter((m) => l.nouvelles.includes(m[0]) && m.length <= a.motMax + 2), taille, rnd);
  if (l.genre === 'nombres') {
    const choses = motsPour(connus, age).filter((m) => ['chats', 'chat', 'lapin', 'pomme', 'poire', 'robot', 'ballon', 'livre', 'fusée', 'pirate', 'bonbon', 'dragon', 'avion', 'vélo'].includes(m));
    return remplir(Array.from({ length: 14 }, () => `${2 + Math.floor(rnd() * (age === 'petit' ? 28 : 998))} ${tirer(choses, rnd)}s`), taille, rnd);
  }
  if (l.genre === 'mots') {
    const m = motsPour(connus, age, l.avec);
    if (m.length >= 8) return remplir(m, taille, rnd);
  }
  // Touches : des groupes, puis de vrais mots dès qu'il en existe avec les nouvelles lettres.
  const mots = l.nouvelles ? motsPour(connus, age, l.nouvelles) : [];
  const g = groupes(l.nouvelles, connus, mots.length >= 5 ? taille * 0.6 : taille, rnd);
  return mots.length >= 5 ? `${g} ${remplir(mots, taille * 0.4, rnd)}` : g;
}

/** Touches qui posent le plus de problèmes (assez de frappes pour être fiables). */
export function touchesFaibles(profil, max = 5) {
  return profil.touches.filter((t) => t.touche !== ' ' && t.frappes >= 8 && t.erreurs / t.frappes > 0.06)
    .sort((a, b) => b.erreurs / b.frappes - a.erreurs / a.frappes).slice(0, max);
}
export function exerciceSurMesure(profil, rnd = Math.random, facteur = 1) {
  const connus = connusPar(profil), age = profil.age;
  const faibles = touchesFaibles(profil).map((t) => t.touche).filter((c) => connus.includes(c)).join('');
  const taille = AGES[age].taille * facteur, mots = motsPour(connus, age, faibles);
  if (!faibles) return mots.length >= 8 ? remplir(mots, taille, rnd) : groupes('', connus, taille, rnd);
  return mots.length >= 5 ? `${groupes(faibles, connus, taille * 0.4, rnd)} ${remplir(mots, taille * 0.6, rnd)}` : groupes(faibles, connus, taille, rnd);
}

// ---------- Badges (déduits des résultats) ----------
const jeu = (p, r) => p.meilleurs[`jeu:${r}`]?.score ?? 0;
const vite = (p) => Math.max(0, ...Object.values(p.meilleurs).filter((m) => m.type === 'lecon').map((m) => +m.mpm));
// ---------- Classement ----------
const points = (n) => `${n} point${n > 1 ? 's' : ''}`;
const mpm = (n) => `${String(n).replace('.', ',')} mots/min`;
/** Résultat ramené à la difficulté de l'âge : un même effort donne la même valeur à 7 ans et à 40 ans. */
const indiceVitesse = (p) => Math.round(vite(p) / AGES[p.age].vitesse);
const aRythme = (id) => (p) => Math.round(jeu(p, id) / AGES[p.age].rythme);
// Au mot éclair, les plus jeunes ont des mots plus courts, donc moins de points à gagner par mot.
const parMot = (age) => { const m = MOTS.filter((x) => x.length > 2 && x.length <= AGES[age].motMax); return 12 + (4 * m.join('').length) / m.length; };
const aLongueur = (p) => Math.round((jeu(p, 'eclair') * parMot('moyen')) / parMot(p.age));
// [nom, valeur qui classe, texte affiché, résultat brut affiché dessous si pondéré]
export const CLASSEMENTS = [
  ['Cette semaine', (p) => +p.xp_semaine, points],
  ['Depuis le début', (p) => +p.xp, points],
  ['Étoiles', (p) => totalEtoiles(p), (n) => `★ ${n}`],
  ['Vitesse', indiceVitesse, points, (p) => mpm(vite(p))],
  ['Pluie de lettres', aRythme('pluie'), points, (p) => `score ${jeu(p, 'pluie')}`],
  ['Fantômes', aRythme('fantomes'), points, (p) => `score ${jeu(p, 'fantomes')}`],
  ['Course', (p) => jeu(p, 'course'), points],
  ['Mot éclair', aLongueur, points, (p) => `score ${jeu(p, 'eclair')}`],
];
/** Du premier au dernier ; à égalité, même rang. Sans résultat, pas de rang. */
export function classer(profils, valeur) {
  const l = profils.map((p) => ({ p, v: valeur(p) })).sort((a, b) => b.v - a.v);
  for (const x of l) x.rang = x.v > 0 ? 1 + l.filter((y) => y.v > x.v).length : 0;
  return l;
}

export const BADGES = [
  ['🌱', 'Premier pas', 'Réussir une leçon', (p) => totalEtoiles(p) >= 1],
  ['⭐', 'Chasseur d’étoiles', 'Gagner 15 étoiles', (p) => totalEtoiles(p) >= 15],
  ['🌟', 'Constellation', 'Gagner 60 étoiles', (p) => totalEtoiles(p) >= 60],
  ['👑', 'Collection parfaite', 'Avoir 3 étoiles partout', (p) => totalEtoiles(p) === LECONS.length * 3],
  ['🎯', 'Sans faute', 'Finir une leçon à 100 %', (p) => Object.values(p.meilleurs).some((m) => m.type === 'lecon' && +m.precision === 100)],
  ['🔥', 'Trois jours', 'Jouer 3 jours de suite', (p) => p.serie >= 3],
  ['🚒', 'Une semaine', 'Jouer 7 jours de suite', (p) => p.serie >= 7],
  ['🐢', '10 mots par minute', 'Dans une leçon', (p) => vite(p) >= 10],
  ['🐇', '20 mots par minute', 'Dans une leçon', (p) => vite(p) >= 20],
  ['🐆', '30 mots par minute', 'Dans une leçon', (p) => vite(p) >= 30],
  ['🚀', '45 mots par minute', 'Dans une leçon', (p) => vite(p) >= 45],
  ['☔', 'Parapluie', '300 points à la pluie', (p) => jeu(p, 'pluie') >= 300],
  ['👻', 'Chasse-fantômes', '300 points aux fantômes', (p) => jeu(p, 'fantomes') >= 300],
  ['🏁', 'Champion', 'Gagner une course', (p) => (p.meilleurs['jeu:course']?.etoiles ?? 0) >= 3],
  ['🧠', 'Mémoire éclair', '300 points au mot éclair', (p) => jeu(p, 'eclair') >= 300],
  ['⏱️', 'Une heure de jeu', 'Taper une heure en tout', (p) => p.duree >= 3600],
];
export const badgesDe = (p) => BADGES.filter((b) => b[3](p));
