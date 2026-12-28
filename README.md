# Azerty

Un jeu gratuit, sans pub et hors ligne pour apprendre à taper au clavier AZERTY en famille, dès 6 ans. **[Voir le site](https://gus9149.github.io/Azerty/)**

![Une leçon : les mains montrent quel doigt utiliser](docs/images/lecon.png)

- Un profil par joueur, six tranches d'âge
- Dix paliers, du débutant à l'expert, avec un défi pour ouvrir le suivant
- Quatre mini-jeux, un défi du jour, des badges
- Un classement familial pondéré selon l'âge
- Un espace parents : vitesse, précision, touches à travailler
- Tout reste sur l'ordinateur : ni compte, ni publicité, ni envoi de données

## Installer (Windows 10 et 11)

1. Télécharger **[Azerty-Setup.exe](https://github.com/Gus9149/Azerty/releases/latest/download/Azerty-Setup.exe)**.
2. L'ouvrir et suivre l'assistant. Rien d'autre à installer, pas de droits administrateur.

L'installateur n'est pas signé : Windows peut afficher « Windows a protégé votre ordinateur ». Dans ce cas, « Informations complémentaires » puis « Exécuter quand même ». L'empreinte SHA-256 est publiée à côté du fichier.

### Avec une IA

À copier dans Claude Code, Codex ou un autre assistant qui peut exécuter des commandes :

> Installe et lance le jeu Azerty en suivant https://raw.githubusercontent.com/Gus9149/Azerty/main/INSTALLATION-IA.md

## Un souci, une idée ?

[Signaler un bug](https://github.com/Gus9149/Azerty/issues/new?template=1-bug.yml) ou [proposer une évolution](https://github.com/Gus9149/Azerty/issues/new?template=2-evolution.yml). Ces pages sont publiques : pas de prénom d'enfant.

## Développer

PHP 8.2 ou plus (celui de XAMPP convient), SQLite, HTML et JavaScript sans dépendance.

- Lancer : `lancer.ps1`, ou `php -S 127.0.0.1:8137 -t public`
- Tester : `node tests/tout.mjs` (Chrome et XAMPP nécessaires)
- Construire l'installateur : `installeur\construire.ps1` (Inno Setup 6 nécessaire)

L'installateur contient [PHP](https://www.php.net/), distribué sous la PHP License (texte fourni dans le dossier `php`).

## Licence

[MIT](LICENSE) : chacun peut utiliser, modifier et redistribuer le jeu, en gardant la mention de licence.
