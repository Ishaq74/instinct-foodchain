# Audit 01 — Inventaire technique du prototype

> Le prototype historique observé lors de cet audit est désormais conservé sous `prototype.html`. Les références à son ancien nom sont historiques.


## 0. Périmètre et niveau de preuve

**Statut : observations d'audit statique.**

- Dépôt : Ishaq74/instinct-foodchain
- Fichier : prototype.html
- SHA du blob examiné : 08bebf2faf2556c2c24867fced77dbd74273d8ff
- Taille : 73 239 caractères.
- Organisation rapportée : 668 lignes et trois blocs JavaScript classiques.
- Aucun changement de code pendant cet audit.
- Audit statique : il ne prouve ni le comportement à l'exécution, ni les performances réelles, ni l'absence de bugs.

Le relevé initial a identifié 34 fonctions déclarées et 26 fonctions fléchées affectées à des variables. Ce comptage n'est pas garanti après modification du fichier.

## 1. Organisation

Le prototype est une page HTML autonome qui charge Three.js depuis un CDN et regroupe le jeu dans un fichier central. Il ne s'agit pas encore d'une application structurée en modules ES.

Le code est organisé par couches successives : une fonction conserve parfois une référence à sa version antérieure, puis une nouvelle version appelle l'ancienne et ajoute un comportement.

Exemple de principe :

~~~js
const oldEnd = end;
end = function (win, text) {
  oldEnd(win, text);
  // ajout des statistiques ou de la transition
};
~~~

Une fonction visible dans le fichier peut donc ne pas être l'implémentation finale appelée à l'exécution.

## 2. Fonctions remplacées ou enveloppées

Comptage rapporté :

| Fonction | Versions successives rapportées | Enrichissements observés |
|---|---:|---|
| model | 4 | Modèles initiaux, catalogue d'espèces, géométrie détaillée et finitions. |
| world | 5 | Monde initial, éclairage, biomes, décors et effets/optimisations. |
| ball | 3 | Géométrie progressivement enrichie. |
| preview | 3 | Aperçu initial puis enrichissement de la sélection. |
| end | 3 | Fin de partie, statistiques, journal et transitions de résultat. |
| start | 2 | Initialisation puis application de la difficulté à l'IA. |
| sound | 2 | Production audio puis contrôle du volume. |
| say | 2 | Message puis enrichissement lié au journal. |
| trans | 2 | Traduction puis enrichissements. |

Précision : les fonctions centrales senses, act, move, think et update ont été relevées comme définies une seule fois, contrairement à plusieurs fonctions de présentation. Ne pas généraliser l'observation des wrappers à toutes les fonctions.

### Conséquences

Les enveloppes rendent le propriétaire réel d'un comportement moins évident, rendent l'ordre d'initialisation important, compliquent le suivi des effets de bord et augmentent le risque d'extraction incomplète.

Pendant la migration, chaque responsabilité doit avoir un propriétaire unique. Ne pas supprimer les wrappers avant d'avoir réuni et testé tous les comportements qu'ils ajoutent.

## 3. Cartographie fonctionnelle

| Domaine | Fonctions / données | Destination envisagée |
|---|---|---|
| Distance | dist() | Core |
| Camouflage | hidden() | Core |
| Perception | senses() | Core |
| Attaque / esquive | act() | Core + événements Client |
| Cri / signalement | cry() | Core pour la règle ; Client pour audio et messages |
| Déplacement | move() | Séparer Core et présentation |
| IA | think() | Core |
| Orchestration | update() | Décomposer Application, Core et Client |
| Démarrage | start() | Séparer création Core et initialisation Client |
| Fin de partie | end() | Core décide ; Client présente |
| Audio | sound() | Client |
| Messages | say() | Client |
| Monde et biomes | world(), decor() | Client 3D, avec zones de gameplay simples pour Core |
| Modèles | model(), bird(), loft() | Client 3D |
| Géométrie | part(), ball(), box(), limb(), shade(), scatter(), instance() | Client 3D |
| Menu et aperçu | preview(), panel() | Client |
| Paramètres | apply(), save(), trans() | Client |
| Caméra | yaw, pitch, fp et fonctions associées | Client |

Ce tableau donne une destination conceptuelle, pas un ordre mécanique de déplacement des fonctions.

## 4. Variables et objets globaux relevés

Dans les scripts classiques, distinguer les déclarations globales lexicales let/const, les déclarations de fonctions globales et les affectations non déclarées qui peuvent créer des propriétés implicites de window en mode non strict.

### 4.1 État de jeu hybride G

G est le conteneur central de la partie. Il mélange données de simulation et présentation.

| Champ | Sens observé / rapporté | Destination envisagée |
|---|---|---|
| pred, prey | Les deux animaux | Core |
| me, ai | Références joueur et adversaire IA | Rôles / contrôleur de partie |
| patches | Zones d'herbe utilisées pour camouflage | Core, sous forme de données |
| ref | Position du refuge | Core |
| t | Temps restant | Core |
| hunger | Faim du prédateur | Core |
| wind | Direction utilisée par la perception | Core |
| flair | Signal/indice avec aspect visuel | À séparer entre règle minimale et présentation |
| over | Simulation arrêtée, pause ou partie terminée selon le chemin | Statut explicite |
| scent | Tableau de meshes de particules/indices | Client |
| shake | Secousse de caméra | Client |
| beat | Cadence/effet audio | Client |
| msgT | Durée d'affichage d'un message | Client |
| min | Distance minimale, utilisée dans les statistiques | Statistique, pas règle de victoire |

Ne pas recopier G tel quel dans un futur GameState. Répartir chaque champ selon son rôle et ses consommateurs.

### 4.2 Catalogue, contrôles et sélection

| Élément | Rôle relevé | Destination |
|---|---|---|
| D | Données des biomes et définitions par défaut prédateur/proie | Séparer gameplay et biome visuel |
| R_ | Catalogue des espèces sélectionnables | Données ; présentation isolée |
| LOOK | Paramètres visuels/proportions/palette | Client |
| V | Correspondance espèce vers modèle, couleur et échelle | Client |
| SP | Paramètres morphologiques utilisés par les modèles | Client |
| K | État des touches | Client |
| stick | Entrée tactile directionnelle | Client |
| yaw, pitch, fp | Orientation et mode de caméra | Client |
| cfg | Configuration utilisateur mêlant plusieurs catégories | À séparer |
| ACT | Définition des commandes/raccourcis | Client |
| arena, pick, foe | Biome et espèces choisies dans le menu | Application / Client |
| biomes | Noms affichés des biomes | Client |
| logs, tab, wait, paused | Journal, onglet, attente de touche, pause UI | Client / Application |

Un audit initial a également mentionné looks parmi les variables globales. Son rôle exact et sa déclaration doivent être revérifiés dans la version du fichier utilisée avant toute migration. Ne pas le traiter comme un fait stabilisé.

### 4.3 Rendu et audio

| Élément | Responsabilité | Destination |
|---|---|---|
| T | Référence à Three.js | Client |
| rend | Renderer WebGL | Client |
| cam | Caméra principale | Client |
| scene | Scène Three.js | Client |
| sun | Lumière | Client |
| wind (uniforme de rendu) | Animation visuelle de végétation | Client |
| models, faces, skin | Modèles et apparence de sélection | Client |
| SPH, motes, glows | Géométrie, particules, textures | Client |
| AC | AudioContext | Client Audio |
| noiseBuf | Buffer audio | Client Audio |

Collision de nom à éviter : G.wind est une donnée de simulation pour la détection ; wind au niveau du rendu est un uniforme Three.js. Ce sont deux concepts différents.

### 4.4 Anomalie de déclaration

Une affectation txt = ... a été signalée autour de la ligne 377, sans déclaration visible à cet endroit. Dans un script classique non strict, cela peut créer une propriété globale implicite. Relire le contexte exact dans la version courante avant correction. TypeScript strict devra rendre ce type d'erreur impossible à masquer.

## 5. Couplages critiques

### move()

La fonction combine au moins quatre responsabilités :
1. règles de mouvement : vitesse, sprint, limites du terrain ;
2. état de simulation : endurance, dash, vitesse, altitude et vélocité ;
3. effets de gameplay : faim et coût d'une attaque ratée ;
4. présentation : mesh, rotation, phase d'animation des pattes et ailes, sons/messages associés.

Ne pas déplacer move() en bloc dans le Core. Extraire les calculs et transitions d'état, puis laisser une vue Client interpréter l'état.

### think()

La fonction prend des décisions d'IA, mais dépend de G et déclenche directement actions et déplacement. Elle utilise perception, refuge, vent, zones d'herbe, cooldowns et distances.

La cible est une fonction de décision Core qui ne touche ni mesh ni audio.

### update()

C'est le principal hub de couplage. Il orchestre :
- lecture des touches et joystick ;
- mouvement du joueur ;
- décision et mouvement de l'IA ;
- actions déclenchées par les touches ;
- temps et faim ;
- effets sonores et visuels ;
- HUD ;
- caméra et secousse ;
- conditions de victoire.

Il doit être décomposé, pas déplacé tel quel dans Core.

## 6. Boucles et horloges

Les audits ont relevé :
- rend.setAnimationLoop() pour la boucle principale ;
- plusieurs usages de requestAnimationFrame() ;
- une boucle de diagnostic des performances ;
- une boucle d'effets visuels.

Leur coordination exacte doit être revérifiée au moment de la migration. Certaines animations et certains effets utilisent directement performance.now(). Il faut distinguer temps de simulation et temps de présentation.

La boucle principale rapportée calcule dt = clamp((t - last) / 1000, 0.001, 0.05), puis appelle update(dt) si une partie existe et n'est pas marquée over, avant de rendre la scène.

Cela plafonne les grands pas, mais ne rend pas la simulation indépendante de la fréquence de rendu.

## 7. Limites de l'inventaire

Cet audit ne prouve pas que toutes les boucles ont été testées, que toutes les variables sont exhaustivement classées, que l'IA est équilibrée, que les wrappers sont sans régression ou que les performances sont satisfaisantes. Les numéros de ligne doivent être revalidés sur la version du fichier concernée.

## 8. Procédure avant extraction

1. Relire la définition finale et tous ses wrappers.
2. Relever chaque lecture et écriture de son état.
3. Identifier chaque effet de bord.
4. Écrire des tests de caractérisation.
5. Extraire le calcul pur.
6. Adapter le Client.
7. Comparer au prototype.
8. Supprimer l'ancien chemin seulement après validation.
