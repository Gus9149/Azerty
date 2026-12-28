// Ajoute le relevé du jour à telechargements.csv et refait le tableau de bord (README de la branche « suivi »).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const [total, etoiles] = process.argv.slice(2).map(Number);
if (!Number.isInteger(total) || !Number.isInteger(etoiles)) throw new Error('usage : suivi.mjs <total> <etoiles>');
const jour = process.env.JOUR ?? new Date().toISOString().slice(0, 10);
const csv = 'telechargements.csv';
const lignes = existsSync(csv) ? readFileSync(csv, 'utf8').trim().split('\n').slice(1).map((l) => l.split(',')) : [];
const autres = lignes.filter((l) => l[0] !== jour);
autres.push([jour, total, etoiles]);
autres.sort((a, b) => (a[0] < b[0] ? -1 : 1));
writeFileSync(csv, 'jour,total,etoiles\n' + autres.map((l) => l.join(',')).join('\n') + '\n');

/** Téléchargements gagnés sur les n derniers jours (depuis le premier relevé si le suivi est plus récent). */
const gain = (n) => {
  const limite = new Date(Date.parse(jour) - n * 864e5).toISOString().slice(0, 10);
  const base = autres.findLast((l) => l[0] <= limite) ?? autres[0];
  return total - base[1];
};
const recents = autres.slice(-30);
const graphique = recents.length > 1 ? `
\`\`\`mermaid
xychart-beta
  title "Téléchargements cumulés"
  x-axis [${recents.map((l) => `"${l[0].slice(8)}/${l[0].slice(5, 7)}"`).join(', ')}]
  y-axis "Total" 0 --> ${Math.max(10, Math.ceil(total * 1.1))}
  line [${recents.map((l) => l[1]).join(', ')}]
\`\`\`
` : '\nLa courbe apparaîtra au deuxième relevé.\n';
writeFileSync('README.md', `# Téléchargements d'Azerty

| Total | 7 derniers jours | 30 derniers jours | Étoiles |
|---:|---:|---:|---:|
| **${total}** | +${gain(7)} | +${gain(30)} | ${etoiles} |
${graphique}
Relevé du ${jour.split('-').reverse().join('/')}. Compteur public de GitHub : il compte les téléchargements, pas les joueurs, et inclut les essais du développeur. Le jeu lui-même ne mesure et n'envoie rien. Historique complet : [telechargements.csv](telechargements.csv).
`);
