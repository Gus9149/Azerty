<?php
// API locale d'Azerty : profils, résultats, statistiques par touche. Base SQLite dans data/ (hors du dossier servi).
declare(strict_types=1);
date_default_timezone_set('Europe/Paris');
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

// Tranche d'âge => rythme des jeux (mêmes valeurs que dans public/js/parcours.js)
const AGES = ['petit' => 0.6, 'moyen' => 1, 'grand' => 1.5, 'jeune' => 1.7, 'adulte' => 1.85, 'senior' => 1.3];

function repondre(array $d, int $code = 200): never {
    http_response_code($code);
    echo json_encode($d, JSON_UNESCAPED_UNICODE);
    exit;
}
function refuser(string $message, int $code = 400): never { repondre(['erreur' => $message], $code); }

set_exception_handler(function (Throwable $e) {
    error_log((string) $e);
    refuser('Erreur du serveur.', 500);
});

// Seule la page locale a le droit d'appeler l'API (un site ouvert à côté ne le peut pas).
$hote = preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? '');
if (!in_array($hote, ['127.0.0.1', 'localhost'], true) || ($_SERVER['HTTP_X_AZERTY'] ?? '') !== '1') refuser('Accès refusé.', 403);

function base(): PDO {
    static $db = null;
    if ($db) return $db;
    $dossier = getenv('AZERTY_DATA') ?: dirname(__DIR__) . '/data';
    if (!is_dir($dossier)) mkdir($dossier, 0777, true);
    $fichier = "$dossier/azerty.sqlite";
    sauvegarder($dossier, $fichier);
    $db = new PDO("sqlite:$fichier", null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    $db->exec('PRAGMA foreign_keys = ON');
    $db->exec('CREATE TABLE IF NOT EXISTS profils (
        id INTEGER PRIMARY KEY, nom TEXT NOT NULL UNIQUE COLLATE NOCASE, avatar TEXT NOT NULL, age TEXT NOT NULL, cree_le TEXT NOT NULL)');
    $db->exec('CREATE TABLE IF NOT EXISTS resultats (
        id INTEGER PRIMARY KEY, profil_id INTEGER NOT NULL REFERENCES profils(id) ON DELETE CASCADE,
        type TEXT NOT NULL, ref TEXT NOT NULL, etoiles INTEGER NOT NULL, mpm REAL NOT NULL, precision_ REAL NOT NULL,
        duree INTEGER NOT NULL, score INTEGER NOT NULL, xp INTEGER NOT NULL, jour TEXT NOT NULL, fait_le TEXT NOT NULL)');
    $db->exec('CREATE INDEX IF NOT EXISTS i_resultats ON resultats(profil_id, type, ref)');
    $db->exec('CREATE TABLE IF NOT EXISTS touches (
        profil_id INTEGER NOT NULL REFERENCES profils(id) ON DELETE CASCADE, touche TEXT NOT NULL,
        frappes INTEGER NOT NULL, erreurs INTEGER NOT NULL, PRIMARY KEY (profil_id, touche))');
    if (defined('LANCEUR_JOUEUR') && !in_array('lanceur_id', array_column($db->query('PRAGMA table_info(profils)')->fetchAll(), 'name'), true))
        $db->exec('ALTER TABLE profils ADD COLUMN lanceur_id INTEGER');
    return $db;
}

// Une copie de la base par jour d'utilisation, les 15 dernières sont gardées.
function sauvegarder(string $dossier, string $fichier): void {
    if (!is_file($fichier)) return;
    $dest = "$dossier/sauvegardes";
    if (!is_dir($dest)) mkdir($dest);
    $copie = "$dest/azerty-" . date('Y-m-d') . '.sqlite';
    if (is_file($copie)) return;
    copy($fichier, $copie);
    $toutes = glob("$dest/azerty-*.sqlite");
    sort($toutes);
    foreach (array_slice($toutes, 0, -15) as $vieille) unlink($vieille);
}

function lignes(string $sql, array $p = []): array {
    $r = base()->prepare($sql);
    $r->execute($p);
    return $r->fetchAll();
}
function executer(string $sql, array $p = []): void { base()->prepare($sql)->execute($p); }

function serie(int $id): int {
    $jours = array_column(lignes('SELECT DISTINCT jour FROM resultats WHERE profil_id = ? ORDER BY jour DESC', [$id]), 'jour');
    if (!$jours) return 0;
    $attendu = new DateTimeImmutable('today');
    if ($jours[0] !== $attendu->format('Y-m-d')) $attendu = $attendu->modify('-1 day');
    $n = 0;
    foreach ($jours as $j) {
        if ($j !== $attendu->format('Y-m-d')) break;
        $n++;
        $attendu = $attendu->modify('-1 day');
    }
    return $n;
}

function profil(int $id): array {
    $p = lignes('SELECT * FROM profils WHERE id = ?', [$id])[0] ?? null;
    if (!$p) refuser('Ce profil n\'existe pas.', 404);
    $t = lignes('SELECT COALESCE(SUM(xp),0) xp, COALESCE(SUM(duree),0) duree, COUNT(*) nb FROM resultats WHERE profil_id = ?', [$id])[0];
    $p += $t;
    $p['serie'] = serie($id);
    $p['xp_semaine'] = lignes('SELECT COALESCE(SUM(xp),0) n FROM resultats WHERE profil_id = ? AND jour >= ?', [$id, date('Y-m-d', strtotime('monday this week'))])[0]['n'];
    $p['aujourdhui'] = date('Y-m-d');
    $p['meilleurs'] = [];
    foreach (lignes('SELECT type, ref, MAX(etoiles) etoiles, MAX(mpm) mpm, MAX(precision_) "precision", MAX(score) score, COUNT(*) nb
                     FROM resultats WHERE profil_id = ? GROUP BY type, ref', [$id]) as $m) $p['meilleurs'][$m['type'] . ':' . $m['ref']] = $m;
    $p['touches'] = [];
    foreach (lignes('SELECT touche, frappes, erreurs FROM touches WHERE profil_id = ?', [$id]) as $x) $p['touches'][] = $x;
    $p['historique'] = array_reverse(lignes('SELECT type, ref, etoiles, mpm, precision_ "precision", duree, score, fait_le
                     FROM resultats WHERE profil_id = ? ORDER BY id DESC LIMIT 60', [$id]));
    if (!$p['meilleurs']) $p['meilleurs'] = new stdClass();
    return $p;
}

function nomValide(mixed $nom): string {
    $nom = trim(preg_replace('/\s+/u', ' ', is_string($nom) ? $nom : '') ?? '');
    if ($nom === '' || mb_strlen($nom) > 20) refuser('Le nom doit faire entre 1 et 20 caractères.');
    return $nom;
}
function choixAge(mixed $a): string { return is_string($a) && isset(AGES[$a]) ? $a : refuser('Tranche d\'âge inconnue.'); }
function avatarValide(mixed $a): string { return is_string($a) && $a !== '' && mb_strlen($a) <= 8 ? $a : refuser('Avatar invalide.'); }
function nomLibre(string $nom, int $sauf = 0): void {
    foreach (lignes('SELECT id, nom FROM profils') as $p)
        if ((int) $p['id'] !== $sauf && mb_strtolower($p['nom']) === mb_strtolower($nom)) refuser('Ce nom est déjà pris.');
}
function borne(mixed $v, float $min, float $max): float { return max($min, min($max, is_numeric($v) ? (float) $v : 0)); }

// Dans le lanceur de jeux (facultatif) : le joueur vient du lanceur. Son profil est retrouvé par numéro,
// la première fois par nom, sinon il est créé.
function profilDuLanceur(array $j): int {
    $p = lignes('SELECT id FROM profils WHERE lanceur_id = ?', [$j['id']])[0] ?? null;
    if ($p) return (int) $p['id'];
    $presents = array_column(LANCEUR_JOUEURS, 'id');
    $noms = [];
    foreach (lignes('SELECT id, nom, lanceur_id FROM profils') as $x) {
        $noms[] = mb_strtolower($x['nom']);
        if (mb_strtolower($x['nom']) !== mb_strtolower($j['nom']) || in_array((int) $x['lanceur_id'], $presents, true)) continue;
        executer('UPDATE profils SET lanceur_id = ? WHERE id = ?', [$j['id'], $x['id']]);
        return (int) $x['id'];
    }
    $nom = $j['nom'];
    for ($n = 2; in_array(mb_strtolower($nom), $noms, true); $n++) $nom = mb_substr($j['nom'], 0, 17) . " $n";
    $a = $j['age'] ?? 10;
    executer('INSERT INTO profils (nom, avatar, age, cree_le, lanceur_id) VALUES (?,?,?,?,?)', [$nom, $j['avatar'],
        $a < 9 ? 'petit' : ($a < 12 ? 'moyen' : ($a < 16 ? 'grand' : ($a < 18 ? 'jeune' : 'adulte'))), date('Y-m-d H:i:s'), $j['id']]);
    return (int) base()->lastInsertId();
}

$action = $_GET['a'] ?? '';
$ecrit = in_array($action, ['creer', 'modifier', 'supprimer', 'resultat'], true);
if ($ecrit && $_SERVER['REQUEST_METHOD'] !== 'POST') refuser('Méthode refusée.', 405);
$d = $ecrit ? json_decode(file_get_contents('php://input'), true) : [];
if (!is_array($d)) refuser('Données illisibles.');
$id = (int) ($d['id'] ?? $_GET['id'] ?? 0);
if (defined('LANCEUR_JOUEUR')) {
    if ($action === 'resume') { // bilan pour l'espace parents du lanceur : numéro du joueur => lignes à afficher
        $bilan = [];
        foreach (lignes('SELECT p.lanceur_id, COUNT(r.id) nb, COALESCE(SUM(r.duree),0) duree, MAX(r.fait_le) dernier, p.id FROM profils p LEFT JOIN resultats r ON r.profil_id = p.id WHERE p.lanceur_id IS NOT NULL GROUP BY p.id') as $x) {
            $l = lignes("SELECT mpm, precision_ FROM resultats WHERE profil_id = ? AND type = 'lecon' AND mpm > 0 ORDER BY id DESC LIMIT 10", [$x['id']]);
            $moyenne = fn(string $k) => str_replace('.', ',', (string) round(array_sum(array_column($l, $k)) / count($l), 1));
            $bilan[$x['lanceur_id']] = $x['nb'] ? array_merge([['Exercices faits', (string) $x['nb']]], $l ? [['Vitesse récente', $moyenne('mpm') . ' mots/min'], ['Précision récente', $moyenne('precision_') . ' %']] : []) : [];
        }
        repondre(['joueurs' => $bilan ?: new stdClass()]);
    }
    if (!LANCEUR_JOUEUR || in_array($action, ['creer', 'supprimer'], true)) refuser('Accès refusé.', 403);
    $id = profilDuLanceur(LANCEUR_JOUEUR); // un joueur n'agit que sur son propre profil
    if ($action === 'moi') $action = 'profil';
}

switch ($action) {
    case 'profils':
        repondre(['profils' => array_map(fn($l) => profil((int) $l['id']), lignes('SELECT id FROM profils ORDER BY id'))]);

    case 'profil':
        repondre(['profil' => profil($id)]);

    case 'creer':
        $nom = nomValide($d['nom'] ?? null);
        nomLibre($nom);
        executer('INSERT INTO profils (nom, avatar, age, cree_le) VALUES (?,?,?,?)',
            [$nom, avatarValide($d['avatar'] ?? null), choixAge($d['age'] ?? null), date('Y-m-d H:i:s')]);
        repondre(['profil' => profil((int) base()->lastInsertId())]);

    case 'modifier':
        profil($id);
        $nom = nomValide($d['nom'] ?? null);
        nomLibre($nom, $id);
        executer('UPDATE profils SET nom = ?, avatar = ?, age = ? WHERE id = ?',
            [$nom, avatarValide($d['avatar'] ?? null), choixAge($d['age'] ?? null), $id]);
        repondre(['profil' => profil($id)]);

    case 'supprimer':
        $p = profil($id);
        if (mb_strtolower(trim((string) ($d['nom'] ?? ''))) !== mb_strtolower($p['nom'])) refuser('Le nom saisi ne correspond pas.');
        executer('DELETE FROM profils WHERE id = ?', [$id]);
        repondre(['ok' => true]);

    case 'resultat':
        $age = profil($id)['age'];
        $type = $d['type'] ?? '';
        $ref = $d['ref'] ?? '';
        if (!in_array($type, ['lecon', 'jeu', 'defi', 'libre'], true) || !is_string($ref) || !preg_match('/^[a-z0-9-]{1,30}$/', $ref)) refuser('Résultat invalide.');
        $etoiles = (int) borne($d['etoiles'] ?? 0, 0, 3);
        $score = (int) borne($d['score'] ?? 0, 0, 1000000);
        $jour = date('Y-m-d');
        if ($type === 'defi') $ref = $jour;
        $deja = lignes('SELECT 1 FROM resultats WHERE profil_id = ? AND type = ? AND ref = ? LIMIT 1', [$id, $type, $ref]) !== [];
        // Les jeux vont plus vite pour les grands et rapportent plus : on ramène au même effort.
        $pondere = in_array($ref, ['pluie', 'fantomes'], true) ? $score / AGES[$age] : $score;
        $xp = match ($type) {
            'lecon' => 10 + 15 * $etoiles,
            'jeu' => 5 + min(40, intdiv((int) $pondere, 10)),
            'defi' => $deja ? 5 : 50,
            'libre' => 15,
        };
        base()->beginTransaction();
        executer('INSERT INTO resultats (profil_id, type, ref, etoiles, mpm, precision_, duree, score, xp, jour, fait_le) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
            [$id, $type, $ref, $etoiles, round(borne($d['mpm'] ?? 0, 0, 250), 1), round(borne($d['precision'] ?? 0, 0, 100), 1),
             (int) borne($d['duree'] ?? 0, 0, 7200), $score, $xp, $jour, date('Y-m-d H:i:s')]);
        foreach (is_array($d['touches'] ?? null) ? array_slice($d['touches'], 0, 150) : [] as $t) {
            if (!is_array($t) || !is_string($t[0] ?? null) || mb_strlen($t[0]) !== 1) continue;
            executer('INSERT INTO touches (profil_id, touche, frappes, erreurs) VALUES (?,?,?,?)
                      ON CONFLICT(profil_id, touche) DO UPDATE SET frappes = frappes + excluded.frappes, erreurs = erreurs + excluded.erreurs',
                [$id, $t[0], (int) borne($t[1] ?? 0, 0, 5000), (int) borne($t[2] ?? 0, 0, 5000)]);
        }
        base()->commit();
        repondre(['profil' => profil($id), 'xp' => $xp]);
}
refuser('Action inconnue.', 404);
