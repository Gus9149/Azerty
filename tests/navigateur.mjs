// Essai dans un vrai Chrome sans fenêtre, avec une base jetable : node tests/navigateur.mjs <partie> [dossier des captures]
// Parties indépendantes, à lancer en parallèle : lecons, avance, jeux, pluie, suivi (voir tests/tout.mjs).
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { LECONS } from '../public/js/parcours.js';

const racine = join(import.meta.dirname, '..'), tmp = mkdtempSync(join(tmpdir(), 'azerty-')), partie = process.argv[2], captures = process.argv[3];
const rang = ['lecons', 'avance', 'jeux', 'suivi', 'pluie'].indexOf(partie);
assert.ok(rang >= 0, 'partie inconnue');
if (captures) mkdirSync(captures, { recursive: true });
const PORT = 8238 + rang, CDP = 9339 + rang, url = `http://127.0.0.1:${PORT}/`, attendre = (ms) => new Promise((r) => setTimeout(r, ms));
const servir = () => spawn('C:/xampp/php/php.exe', ['-S', `127.0.0.1:${PORT}`, '-t', 'public'], { cwd: racine, env: { ...process.env, AZERTY_DATA: join(tmp, 'data') }, stdio: 'ignore' });
let php = servir();
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--remote-debugging-port=' + CDP, `--user-data-dir=${join(tmp, 'chrome')}`, '--window-size=1366,768', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const pret = async () => { for (let i = 0; i < 80; i++) { if (await fetch(url).then((r) => r.ok, () => false)) return; await attendre(100); } throw new Error('le serveur ne démarre pas'); };
const erreurs = [];
let ws;
try {
  let page;
  for (let i = 0; i < 40 && !page; i++) { await attendre(250); page = await fetch(`http://127.0.0.1:${CDP}/json`).then((r) => r.json()).then((l) => l.find((x) => x.type === 'page')).catch(() => null); }
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let n = 0; const att = new Map();
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { att.get(m.id)(m); att.delete(m.id); }
    else if (m.method === 'Runtime.exceptionThrown') erreurs.push(m.params.exceptionDetails.exception?.description);
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') erreurs.push(m.params.args.map((a) => a.description ?? a.value).join(' '));
    else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') erreurs.push(m.params.entry.text);
  };
  const cdp = (method, params = {}) => new Promise((r) => { att.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async (e) => { const r = await cdp('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description + '\n' + e); return r.result.result.value; };
  const photo = async (nom) => { if (captures) writeFileSync(join(captures, nom + '.png'), Buffer.from((await cdp('Page.captureScreenshot')).result.data, 'base64')); };
  const quand = async (e, quoi = e) => { for (let i = 0; i < 80; i++) { if (await js(e)) return; await attendre(100); } await photo('echec'); throw new Error('Jamais arrivé : ' + quoi); };
  const clic = async (t) => { await quand(`[...document.querySelectorAll('button')].some(b=>!b.disabled&&b.textContent.includes(${JSON.stringify(t)}))`, 'bouton ' + t); await js(`[...document.querySelectorAll('button')].filter(b=>!b.disabled&&b.textContent.includes(${JSON.stringify(t)})).at(-1).click()`); await attendre(120); };
  const frapper = async (c) => {
    if (/[êâîôûëï]/.test(c)) { await cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Dead', code: 'BracketLeft', windowsVirtualKeyCode: 221 }); await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Dead', code: 'BracketLeft', windowsVirtualKeyCode: 221 }); }
    await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: c, text: c }); await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: c });
  };
  const tient = async () => assert.ok(await js(`document.documentElement.scrollHeight<=innerHeight`), 'tout doit tenir à l\'écran');
  const ici = () => js(`document.querySelector('.texte .ici')?.textContent.replace('\\u00a0',' ') ?? ''`);
  const copier = async (max = 9999) => { for (let c, i = 0; i < max && (c = await ici()); i++) await frapper(c); };

  await cdp('Runtime.enable'); await cdp('Log.enable'); await cdp('Page.enable');
  await pret();
  await cdp('Page.navigate', { url });

  const envoyer = (a, d) => js(`fetch('api.php?a=${a}',{method:'POST',headers:{'X-Azerty':'1'},body:${JSON.stringify(JSON.stringify(d))}}).then(r=>r.json())`);
  if (partie === 'lecons') {
  await clic('Nouveau joueur'); await photo('01-creation');
  await js(`document.querySelector('#nom').value='<b>Léo</b>'`); await clic("C'est parti");
  await quand(`!!document.querySelector('.suite')`);
  assert.equal(await js(`document.querySelector('.moi b').textContent`), '<b>Léo</b>');
  await photo('02-parcours');
  await clic('Commencer'); await photo('03-preparation'); assert.equal(await js(`document.activeElement.textContent`), 'Je suis prêt'); await clic('Je suis prêt');
  await frapper('x'); assert.equal(await js(`document.querySelectorAll('.fait').length`), 0, 'une faute ne fait pas avancer');
  await copier(12); await photo('04-lecon'); await tient();
  for (const [width, height] of [[1280, 620], [1536, 730], [1920, 950], [2560, 1300]]) { await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }); await attendre(250); await photo(`04-lecon-${width}`); await tient(); }
  await cdp('Emulation.clearDeviceMetricsOverride'); await copier();
  await quand(`!!document.querySelector('.bilan')`); await attendre(700); await photo('05-bilan');
  assert.equal((await fetch(url + 'api.php?a=profils')).status, 403);
  await js(`document.querySelector('.bilan .discret').click()`);
  await cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 800, deviceScaleFactor: 1, mobile: true }); await attendre(300); await photo('18-etroit');
  assert.ok(await js(`document.documentElement.scrollWidth<=innerWidth`), 'débordement horizontal');
  } else {

  // Profil avancé préparé par l'API.
  const { profil } = await envoyer('creer', { nom: 'Zoé', avatar: '🦊', age: 'grand' });
  for (const l of LECONS.filter((x) => x.palier.n < 10)) await envoyer('resultat', { id: profil.id, type: 'lecon', ref: l.id, etoiles: 1 + (l.rangDans % 3), mpm: 15 + l.palier.n * 2 + l.rangDans, precision: 93, duree: 60, touches: [['e', 20, 1], ['ç', 10, 3]] });
  if (partie === 'suivi') { await envoyer('creer', { nom: 'Tom', avatar: '🐼', age: 'petit' }); await cdp('Page.addScriptToEvaluateOnNewDocument', { source: 'const si=setInterval;window.setInterval=(f,t)=>si(f,t/20)' }); } // minute accélérée
  await cdp('Page.reload'); await quand(`document.body?.textContent.includes('Zoé')`); await clic('Zoé'); await attendre(300); await photo('06-parcours-avance');
  }
  if (partie === 'avance') {
  await clic('Ê et Â'); await clic('Je suis prêt');
  assert.match(await js(`document.querySelector('.aide-doigt').textContent`), /accent/);
  await cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Dead', windowsVirtualKeyCode: 221 });
  assert.match(await js(`document.querySelector('.aide-doigt').textContent`), /^E :/);
  await photo('07-touche-morte'); await copier();
  await quand(`document.querySelector('.bilan')?.textContent.includes('100 %')`, 'touche morte sans faute');
  await clic('Retour'); await clic('Quatrième histoire'); await clic('Je suis prêt'); await copier(150); await attendre(400); await photo('08-histoire'); await tient(); await copier();
  await quand(`!!document.querySelector('.bilan')`); await clic('Retour');
  await clic('Défi : Le sommet'); await clic('Je suis prêt'); await photo('09-defi-final'); await copier();
  await quand(`document.querySelector('.bilan')?.textContent.includes('Expert')`); await attendre(500); await photo('10-expert');
  }
  if (partie === 'pluie') {

  // Les quatre jeux.
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1920, height: 950, deviceScaleFactor: 1, mobile: false });
  await clic('Jeux'); await photo('11-jeux');
  await clic('Pluie de lettres');
  for (let i = 0; i < 300 && !(await js(`+document.querySelector('.tableau b').textContent > 50`)); i++) { const c = await js(`(()=>{const g=document.querySelector('.goutte.visee:not(.touchee)')??document.querySelector('.goutte:not(.touchee,.plouf)');return g?[...g.children].find(s=>!s.classList.contains('fait'))?.textContent:''})()`); if (c) await frapper(c); await attendre(90); }
  assert.ok(await js(`+document.querySelector('.tableau b').textContent > 50`)); await attendre(4000); await photo('12-pluie'); await tient();
  for (let i = 0; i < 6 && !(await js(`!!document.querySelector('.bilan')`)); i++) await quand(`!!document.querySelector('.bilan')`, 'fin de la pluie').catch((e) => { if (i === 5) throw e; });
  }
  if (partie === 'jeux') {
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1920, height: 950, deviceScaleFactor: 1, mobile: false }); await attendre(200); await photo('06-parcours-1920');
  await clic('Jeux'); await clic('Chasse aux fantômes'); await quand(`!!document.querySelector('.fantome')`); await photo('13-fantomes'); await tient();
  for (let i = 0; i < 6; i++) { await quand(`!!document.querySelector('.fantome')`); await frapper((await js(`(document.querySelector('.fantome').parentElement.querySelector('b')?.textContent??'')`)).toLowerCase()); }
  assert.ok(await js(`+document.querySelector('.tableau b').textContent > 40`));
  await clic('Quitter'); await clic('La grande course'); await attendre(3300);
  for (let i = 0; i < 400; i++) { const c = await js(`document.querySelector('.ruban .ici')?.textContent.replace('\\u00a0',' ')??''`); if (!c) break; await frapper(c); if (i === 60) { await photo('14-course'); await tient(); } }
  await quand(`document.querySelector('.bilan')?.textContent.includes('Première place')`);
  await clic('Retour'); await clic('Mot éclair'); await photo('15-eclair');
  const mot = await js(`document.querySelector('.eclair-mot').textContent`); for (const c of mot) await frapper(c);
  assert.ok(await js(`+document.querySelector('.tableau b').textContent > 10`));
  await clic('Quitter'); await clic('Mon carnet'); await photo('16-carnet');
  }
  if (partie === 'suivi') {

  // Paramètres : changer de nom et de personnage, sans pouvoir prendre un nom existant.
  await js(`document.querySelector('[aria-label="Paramètres"]').click()`); await photo('20-parametres'); assert.ok(await js(`document.querySelector('.dialogue').getBoundingClientRect().top>=0&&document.querySelector('.dialogue').getBoundingClientRect().bottom<=innerHeight`), 'fiche trop haute');
  await js(`document.querySelector('#nom').value='Tom'`); await clic('Enregistrer'); await quand(`document.querySelector('.erreur')?.textContent.includes('déjà pris')`);
  await js(`document.querySelector('#nom').value='Zoélie'`); await clic('🐬'); await clic('Enregistrer');
  await quand(`document.querySelector('.moi')?.textContent.includes('🐬Zoélie')`);
  await js(`document.querySelector('[aria-label="Paramètres"]').click()`); await js(`document.querySelector('#nom').value='Zoé'`); await clic('Enregistrer');
  await quand(`document.querySelector('.moi b')?.textContent==='Zoé'`);

  // Classement : quatre joueurs, dont un sans résultat.
  for (const [nom, avatar, n] of [['Max', '🦖', 2], ['Lou', '🐸', 0]]) { const r = await envoyer('creer', { nom, avatar, age: nom === 'Max' ? 'adulte' : 'moyen' }); if (n) await envoyer('resultat', { id: r.profil.id, type: 'lecon', ref: '1-1', etoiles: n, mpm: 90, precision: 95, duree: 60 }); }
  await clic('Classement'); await quand(`!!document.querySelector('.podium')`); await photo('19-classement');
  assert.deepEqual(await js(`[...document.querySelectorAll('.marche')].map(m=>m.querySelector('b').textContent+m.querySelector('.bloc-rang').textContent)`), ['Max2e', 'Zoé1er']);
  assert.equal(await js(`document.querySelectorAll('.rangs li').length`), 2);
  await clic('Vitesse'); await quand(`document.querySelector('.rang1 b')?.textContent==='Max'&&document.querySelector('.rang1').textContent.includes('90 mots/min')`); await photo('21-vitesse');
  for (const nom of ['Max', 'Lou']) await js(`fetch('api.php?a=profils',{headers:{'X-Azerty':'1'}}).then(r=>r.json()).then(d=>{const p=d.profils.find(x=>x.nom==='${nom}');return fetch('api.php?a=supprimer',{method:'POST',headers:{'X-Azerty':'1'},body:JSON.stringify({id:p.id,nom:p.nom})}).then(r=>r.ok)})`);
  await clic('Parcours');

  // Défi du jour : la minute s'arrête toute seule.
  await clic('Défi du jour'); await copier(15);
  await quand(`document.querySelector('.bilan')?.textContent.includes('Temps écoulé')`); await clic('Retour');
  await quand(`document.body?.textContent.includes('Fait ! Ton score')`);

  // Redémarrage du serveur : la progression reste. Puis suppression.
  const mort = new Promise((r) => php.once('exit', r)); php.kill(); await mort; php = servir(); await pret();
  await js(`document.querySelector('.moi').click()`); await clic('Espace parents'); await photo('17-parents');
  assert.ok(await js(`document.body.textContent.includes('Expert')`));
  await clic('Supprimer'); await js(`document.querySelector('#conf').value='non'`); await js(`document.querySelector('.dialogue .danger').click()`); await quand(`document.querySelector('.erreur')?.textContent.length>5`);
  await js(`document.querySelector('#conf').value='Tom';document.querySelector('.dialogue .danger').click()`); await quand(`document.querySelectorAll('.enfant').length===1`);
  }
  assert.deepEqual(erreurs.filter((e) => !/status of 400/.test(e)), []);
  console.log(`${partie} : tout est bon.`);
} catch (e) { console.error(partie, e, erreurs); process.exitCode = 1; }
finally { ws?.close(); php.kill(); chrome.kill(); await attendre(1200); try { rmSync(tmp, { recursive: true, force: true }); } catch { /* Chrome finit de se fermer */ } }
