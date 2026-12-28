// Petites fonctions communes.
export function h(tag, props = {}, ...enfants) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...enfants.flat(Infinity).filter((e) => e !== null && e !== undefined && e !== false));
  return el;
}

/** Hasard reproductible (défi du jour, tests). */
export function hasard(graine) {
  let a = 2166136261;
  for (const c of String(graine)) a = Math.imul(a ^ c.codePointAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const tirer = (l, rnd = Math.random) => l[Math.floor(rnd() * l.length)];
export function melanger(l, rnd = Math.random) {
  const r = [...l];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

export async function api(action, donnees = null, params = {}) {
  let r;
  try {
    r = await fetch(`api.php?${new URLSearchParams({ a: action, ...params })}`, {
      method: donnees ? 'POST' : 'GET',
      headers: { 'X-Azerty': '1', ...(donnees ? { 'Content-Type': 'application/json' } : {}) },
      body: donnees ? JSON.stringify(donnees) : undefined,
    });
  } catch { throw new Error('Le jeu ne répond plus. Ferme la fenêtre et relance Azerty depuis le Bureau.'); }
  const j = await r.json().catch(() => ({ erreur: 'Réponse illisible du serveur.' }));
  if (!r.ok) throw new Error(j.erreur ?? 'Erreur inconnue.');
  return j;
}

// Sons fabriqués à la volée, aucun fichier.
let audio, sortie;
export const reglages = {
  get son() { return localStorage.getItem('azerty-son') !== 'non'; },
  set son(v) { localStorage.setItem('azerty-son', v ? 'oui' : 'non'); },
  get clavier() { return localStorage.getItem('azerty-clavier') !== 'non'; },
  set clavier(v) { localStorage.setItem('azerty-clavier', v ? 'oui' : 'non'); },
};
function note(f, debut, duree, type = 'sine', vol = 0.08) {
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + debut;
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(vol * 6, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(g).connect(sortie);
  o.start(t); o.stop(t + duree);
}
export function son(quoi) {
  if (!reglages.son) return;
  if (!audio) {
    audio = new AudioContext();
    sortie = audio.createDynamicsCompressor(); // fort, mais sans saturer quand les sons se superposent
    sortie.connect(audio.destination);
  }
  if (quoi === 'juste') note(620, 0, 0.05, 'triangle', 0.04);
  if (quoi === 'faux') note(150, 0, 0.14, 'square', 0.03);
  if (quoi === 'point') { note(660, 0, 0.09, 'triangle'); note(990, 0.07, 0.13, 'triangle'); }
  if (quoi === 'perdu') { note(300, 0, 0.18, 'triangle'); note(200, 0.15, 0.3, 'triangle'); }
  if (quoi === 'victoire') [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.12, 0.28, 'triangle'));
}
export function lire(texte) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texte);
  u.lang = 'fr-FR'; u.rate = 0.95;
  speechSynthesis.speak(u);
}
