// Contenus en français. Les leçons ne prennent que ce qui se tape avec les touches déjà apprises.
const liste = (s) => [...new Set(s.trim().split(/\s+/))];

export const MOTS = liste(`
elle fille mille fil film lime miel sel ciel gel idem mime ile lie il sied demi mise lisse glisse digue
lune rue mur sur dur jeu feu bleu rire dire lire livre fleur leur fume musique kilo guide furie juge
pile ami papa pluie plage jupe pirate parle rame arme large malade salade planche image magie dragon
le la les des un une du au et est ou mais pour dans sur sous avec chez par
chat chien cheval lapin souris tigre lion ours loup singe panda koala poule canard cochon mouton vache renard hibou tortue dauphin requin baleine
pomme poire banane fraise citron orange cerise raisin melon tomate carotte salade radis pain lait beurre fromage chocolat sucre bonbon glace rouge bleu vert jaune noir blanc rose violet gris marron
maison porte table chaise lit lampe tapis armoire jardin garage cuisine chambre salon escalier balcon
soleil lune nuage vent pluie neige orage montagne rivière forêt océan volcan désert plage mer lac sable vague
école classe stylo cahier crayon gomme règle trousse cartable livre page dessin histoire calcul lecture copain ballon foot tennis judo danse natation piscine patin course match but joueur équipe arbitre stade
vélo train avion bateau voiture camion moto bus tram wagon taxi kayak canoë fusée
robot jouet puzzle carte poupée peluche console manette clavier souris écran image vidéo photo
roi reine prince chevalier dragon sorcier trésor pirate magie potion secret monstre fantôme
main pied bras jambe tête nez bouche oreille genou ventre dos doigt cheveux
petit grand gros joli rapide lent chaud froid doux fort calme drôle gentil heureux triste content
courir sauter manger dormir jouer rire chanter danser nager lancer grimper parler regarder rêver
yoyo yaourt stylo cycle pyjama yeux voyage noyau crayon rayon
zoo zone zigzag onze douze treize quatorze gaz bazar wagon web kiwi western sandwich
taxi boxe texte index saxo exact deux dix six choix voix noix prix croix faux exemple
balle bébé bijou robe tambour arbre biche brise cube tube cabane
voler vivre valise vitesse vrai avoir savoir cave wagon
quand qui que quoi quel quatre quinze coq disque musique pastèque barque
été clé blé thé pré fée idée café poupée musée marché bébé léger début
père mère frère crème pièce lumière sorcière planète chèvre zèbre élève
garçon leçon français maçon façon reçu glaçon balançoire
où déjà voilà là
tête fête bête crêpe rêve forêt fenêtre même être âne gâteau château pâte bâton île boîte huître maître côte hôtel hôpital fantôme bientôt flûte sûr août goûter
noël maïs naïf canoë égoïste mosaïque haïr héroïne
ordinateur informatique programme internet réseau message adresse fichier dossier sauvegarde logiciel imprimante
aventure exploration mystérieux extraordinaire champion entraînement concentration bibliothèque hippopotame photographie astronaute télescope galaxie atmosphère température électricité
`);

export const PRENOMS = liste(`Paul Marie Hugo Lina Louis Emma Jules Rose Adam Alice Tom Sarah Nathan Camille Victor Juliette Quentin Oscar Yanis Wendy Karim Fanny
Gabriel Diego Benjamin Xavier Paris Lyon Marseille Bordeaux Nantes Lille Toulouse Strasbourg France Espagne Italie Belgique Suisse Canada Japon Maroc Afrique Europe Asie`);

export const PHRASES = `
Le chat dort sur le lit.
Papa fait un bon pain.
Le lapin mange une carotte.
Il pleut sur la maison.
Mon ami joue au ballon.
La lune brille dans le ciel.
Tu viens jouer avec moi ?
Le dragon garde son or.
Bravo, tu as bien fait !
Ma robe est rouge et bleue.
Le loup court dans le bois.
Un poisson nage dans la mer.
Qui a pris mon crayon ?
Nous allons au zoo demain.
Lucas saute plus haut que Marie.
Le train part de Paris pour Lyon.
Quel temps fait-il chez toi ?
Oscar et Victor construisent une cabane dans le jardin.
Le pirate cherche son coffre sur une plage de sable blanc.
Dix singes dansent autour du grand arbre.
La voiture jaune roule vite sur la route du sud.
Le robot range la chambre pendant que tout le monde dort.
Le kayak file sur le lac, sans bruit.
Bonjour ! Comment vas-tu ?
Le bébé dort déjà.
Maman a préparé un bon café.
Où est passée ma clé ?
L'école est à côté du musée.
J'ai reçu un vélo pour mon anniversaire.
Ça y est, j'ai gagné !
La sorcière prépare une potion très étrange.
Le garçon a oublié sa leçon à la maison.
Léa a trouvé un trésor caché derrière la porte.
C'est l'été, nous mangeons des glaces à la fraise.
La chèvre de mon père a mangé toutes les fleurs.
L'éléphant se lave avec sa trompe.
D'où vient ce bruit mystérieux ?
L'équipe a marqué trois buts pendant la première mi-temps.
La planète Mars est appelée la planète rouge.
Il a 7 ans et sa cousine en a 12.
Le match commence à 15 heures.
La forêt est pleine de champignons.
Le gâteau est prêt, à table !
Nous avons fêté Noël tous ensemble.
Le fantôme du château a peur des souris.
Ma tête est pleine de rêves.
Le maître ouvre la fenêtre de la classe.
Bientôt, la tempête sera finie.
Un canoë glisse sur l'eau du fleuve.
"Viens !" dit Lina.
"Où es-tu ?" dit Tom.
"C'est moi !" crie Paul.
Zut (encore raté) !
Mon sac : un livre et un stylo.
J'ai deux chats (un noir, un gris).
"Attends-moi !" crie Hugo en courant.
"Qui est là ?" demande la petite voix.
Mon chien (un vrai gourmand) a mangé mon goûter.
Il me faut : du lait, du beurre, du sucre et de la farine.
Prends ton sac, ton manteau et ton écharpe : on y va !
Le guépard peut courir à plus de 100 kilomètres à l'heure.
"Silence !" ordonna le capitaine, les yeux fixés sur l'horizon.
Pour réussir une vidéo, il faut une bonne idée, de la lumière et un peu de patience.
Les astronautes flottent dans la station spatiale, à 400 kilomètres au-dessus de nos têtes.
Après l'entraînement, toute l'équipe a partagé une énorme pizza (sans ananas).
Un bon mot de passe est long, unique et facile à retenir pour toi seul.
Le volcan s'est réveillé cette nuit : une fumée grise monte dans le ciel.
`.trim().split('\n');

export const TEXTES = {
  petit: [
    ['Le petit renard', "Un petit renard vit dans la forêt. Il aime courir et sauter. Un jour, il trouve une clé dorée sous un arbre. Que peut-elle ouvrir ?"],
    ['La clé dorée', "Le renard cherche une porte. Il demande au hibou. \"Va voir le vieux chêne\", dit le hibou. Là, il y a une petite porte ronde."],
    ['La fête', "Derrière la porte, tous les animaux font la fête ! Il y a de la musique et un énorme gâteau. Le renard danse avec ses amis."],
    ['À la plage', "Lina va à la plage avec son frère. Ils font un château de sable avec 4 tours. Une vague arrive. Vite, il faut le protéger !"],
  ],
  moyen: [
    ["L'île au brouillard", "Le bateau avance lentement dans le brouillard. Soudain, une île apparaît. Hugo saute sur le sable, une lampe à la main. Des traces étranges mènent vers la forêt. Il hésite, puis il décide de les suivre. Après tout, une aventure ne se refuse pas !"],
    ['Le robot cuisinier', "Mon robot s'appelle Boulon. Hier, il a voulu faire des crêpes. Il a mis 12 bananes, un litre de lait et... une chaussette ! Toute la cuisine a été repeinte en jaune. \"Recette réussie\", a-t-il annoncé très fièrement."],
    ['Les abeilles', "Une abeille visite des centaines de fleurs chaque jour. Quand elle trouve un bon endroit, elle rentre à la ruche et danse pour prévenir les autres. Sa danse indique la direction et la distance. C'est une vraie carte en mouvement !"],
    ['Le grand match', "Il reste 2 minutes à jouer et les deux équipes sont à égalité. Sarah récupère le ballon, évite une joueuse, puis une autre. Le public se lève. Elle tire... Le ballon frappe le poteau et entre dans le but ! Tout le stade explose de joie."],
  ],
  grand: [
    ['Signal inconnu', "Vers 3 heures du matin, l'antenne capte un signal. Ce n'est pas du bruit : la même séquence se répète toutes les 17 secondes. Alice relit les données, vérifie les câbles, recommence les calculs. Aucun doute possible. Quelque part, très loin, quelqu'un ou quelque chose essaie de parler. Elle prend une grande inspiration et tape sa réponse."],
    ['Le premier programme', "Quand on débute en programmation, on croit que l'ordinateur est intelligent. En réalité, il obéit, exactement et sans réfléchir. Une virgule oubliée, et rien ne marche plus ! C'est agaçant au début, puis cela devient un jeu : trouver l'erreur, la corriger, et regarder enfin son idée prendre vie à l'écran."],
    ['Dans les abysses', "Sous 4000 mètres d'eau, la lumière du soleil n'arrive plus. Pourtant, la vie est partout. Des poissons fabriquent leur propre lumière pour chasser ou se reconnaître. D'autres attendent, immobiles, qu'un repas passe à portée. Nous connaissons mieux la surface de la Lune que le fond de nos océans : il reste beaucoup à explorer."],
    ['La dernière ligne droite', "Le coureur ne sent plus ses jambes. Il lui reste 800 mètres. Devant lui, deux silhouettes ; derrière, un souffle qui se rapproche. Il pense aux matins d'hiver, aux entraînements sous la pluie, à tous ceux qui disaient : \"Tu n'y arriveras jamais.\" Alors il accélère. Pas pour gagner, mais pour savoir jusqu'où il peut aller."],
  ],
};
