> **Portée historique :** le corps de cet audit décrit le prototype monolithique au moment de sa rédaction. Il ne décrit pas le runtime actuel du applicatione. Pour l'état courant, lire [docs/project-status.md](../project-status.md) et [la carte du applicatione](05-client-application-map.md). Les mécanismes de pas fixe, de hasard injectable et de cycle de vie explicite sont désormais implémentés dans le applicatione.

> Le prototype historique observé lors de cet audit est désormais conservé sous `prototype.html`. Les références à son ancien nom sont historiques.


# Audit 03 — Cycle de partie, dépendances et risques d'exécution

## 1. Cycle de vie observé

Le prototype suit ce cycle :
1. Menu : sélection du biome, du camp joueur et des espèces.
2. Préparation : définitions des espèces sélectionnées injectées dans D[arena][camp].
3. Démarrage : start(arena, playerSide) construit monde, animaux, refuge, effets et G.
4. Simulation : boucle Three.js appelle update(dt) tant qu'une partie existe et n'est pas arrêtée.
5. Fin : update() détecte une condition et appelle end().
6. Résultat : affichage des statistiques et du message.
7. Nettoyage différé : après environ 2 secondes, G est remis à null, HUD masqué, aperçu et menu réaffichés.
8. Nouvelle partie : start() reconstruit les éléments de partie.

Renderer et contexte audio sont conservés entre les parties. Une partie a donc un cycle de vie plus court que celui du Client.

## 2. Démarrage détaillé

start(i, side) mélange actuellement :
- sélection de données du biome ;
- création des zones d'herbe via world(d) ;
- création des états animaux ;
- construction des meshes animaux ;
- placement du refuge ;
- création des meshes de refuge et de particules ;
- construction de G ;
- attribution du joueur et de l'IA ;
- réinitialisation de la caméra ;
- manipulation du DOM ;
- initialisation audio.

L'état Core futur ne crée pas de mesh, ne lit pas le DOM et n'initialise pas AudioContext.

### Difficulté

Un wrapper de start() applique après création :

~~~js
G.ai.s *= cfg.diff;
G.ai.v *= cfg.diff;
~~~

Valeurs rapportées :
- facile : 0,85 ;
- normal : 1 ;
- difficile : 1,12.

Cela modifie les vitesses de sprint et de marche de l'IA seulement. La perception, les probabilités d'attaque et les décisions ne sont pas directement modifiées selon l'audit.

La difficulté doit être transmise explicitement à la création de partie, pas lue depuis un global de configuration au cours de la simulation.

## 3. Boucle de jeu

Forme rapportée :

~~~js
rend.setAnimationLoop(t => {
  const dt = clamp((t - last) / 1000, 0.001, 0.05);
  last = t;
  if (G) {
    if (!G.over) update(dt);
    rend.render(scene, cam);
  }
});
~~~

Conséquences :
- simulation exécutée depuis la boucle de rendu ;
- dt borné entre 1 ms et 50 ms ;
- simulation non indépendante de la cadence de rendu ;
- rendu continue quand G.over est vrai tant que G existe ;
- over sert à arrêter la simulation, à la pause ou à la fin selon le chemin.

**Proposition :** simulation à pas fixe applicationée par Application, rendu indépendant. Le stack propose 60 ticks/seconde. Ce choix doit être validé par tests et profilage, pas imposé sans mesure.

## 4. Pause, reprise et fin

### Pause

- ouverture des options en partie : G.over = true, puis paused = true ;
- rendu continue, update(dt) n'est plus appelé ;
- fermeture : si partie et pause existantes, G.over = false et paused = false ;
- certains états clavier sont réinitialisés lors de changements de raccourcis.

G.over signifie plusieurs choses : simulation suspendue ou partie terminée. C'est une ambiguïté de modèle d'état.

### Proposition

Utiliser des états distincts :
- running ;
- paused ;
- finished.

La transition de statut appartient au cycle de vie. Le Client peut afficher les options sans falsifier le résultat de simulation.

### Fin en deux temps

- Core décide du résultat et fige l'état ;
- Client affiche résultat et statistiques ;
- après le délai d'affichage, Application détruit la session et revient au menu.

Ne pas garder un délai d'interface de deux secondes dans le Game Core.

## 5. Configuration

cfg regroupe plusieurs domaines :

| Clé | Usage rapporté | Propriétaire cible |
|---|---|---|
| lang | Langue | Client |
| vol | Volume | Client Audio |
| expo | Exposition | Client rendu |
| amb | Ambiance jour/crépuscule/nuit | Client rendu |
| shadow | Ombres | Client rendu |
| q | Qualité graphique | Client rendu |
| sens | Sensibilité caméra | Client input |
| diff | Difficulté IA | Paramètre de création de partie |
| dev | Affichage développeur | Client |
| bind, lab | Raccourcis et libellés | Client input |

Le prototype historique enregistrait toute sa configuration dans localStorage sous la clé `instinct`. Le applicatione migre progressivement les préférences vers des clés Client dédiées : audio, sensibilité et difficulté.

Chargement rapporté :
- parse JSON avec gestion d'erreur ;
- fusion via Object.assign ;
- pas de validation de chaque champ avant fusion.

Risques : valeur syntaxiquement valide mais invalide pour le domaine, ancien format, type inattendu, valeurs hors limites, paramètres inconnus, reset qui ne restaure pas nécessairement toutes les options.

**Implémentation actuelle :** volume et sensibilité sont bornés à leur plage valide ; difficulté est ramenée à `easy`, `normal` ou `hard`. La difficulté est transmise à `createMatch()` et ne modifie que les vitesses normales et de sprint de l'IA, conformément au wrapper historique. Les réglages graphiques, l'ambiance, les raccourcis et la langue restent à migrer. Aucune bibliothèque supplémentaire n'est nécessaire.

## 6. Hasard et reproductibilité

Le prototype définit const R = Math.random.

Le hasard intervient dans :
- placement animaux ;
- position du refuge ;
- placement des zones d'herbe ;
- éléments du décor ;
- décisions d'attaque de l'IA ;
- direction de certaines esquives ;
- sons et effets visuels.

Le hasard de gameplay et celui de présentation sont mélangés.

**Proposition :**
- Core reçoit une source aléatoire injectable ;
- tests utilisent une séquence déterministe ou un générateur seedé simple ;
- Client conserve son hasard décoratif/audio ;
- pas de bibliothèque supplémentaire tant qu'une fonction next(): number suffit.

Un même état, les mêmes commandes, le même dt et la même séquence aléatoire doivent produire les mêmes résultats.

## 7. Graphe d'appels du noyau

~~~text
setAnimationLoop
  └── update(dt)
       ├── commandes joueur (K / stick)
       ├── act()       [selon entrée]
       ├── cry()       [selon entrée]
       ├── move(joueur)
       ├── think(IA)
       │    ├── senses()
       │    │    ├── dist()
       │    │    └── hidden()
       │    │         └── G.patches
       │    ├── act()
       │    └── move(IA)
       ├── temps / faim / flair
       ├── effets audio / visuels
       ├── conditions de victoire
       ├── HUD
       └── caméra
~~~

Dépendances complémentaires :
- act() appelle directement sound() ;
- cry() appelle sound(), met à jour la mémoire de cible et peut appeler say() ;
- move() modifie données de mouvement et mesh, et peut déclencher son/message ;
- think() utilise refuge, vent, zones d'herbe et mémoire ;
- end() modifie statut, DOM, son et cycle de retour au menu.

Les appels directs vers son, message et mesh sont des effets de bord à supprimer du Core.

## 8. Dépendances à séparer

| Source actuelle | Dépendance | Destination |
|---|---|---|
| G.pred, G.prey | Animaux | Core |
| G.me, G.ai | Rôles joueur/IA | Application / Core |
| G.patches | Zones de dissimulation | Core, données simples |
| G.ref | Refuge | Core |
| G.t, G.hunger, G.wind | Règles de partie | Core |
| G.flair | Signal/indice visuel | À séparer |
| G.scent | Meshes de particules | Client |
| G.shake | Secousse caméra | Client |
| G.beat | Cadence audio | Client |
| G.msgT | Durée message | Client |
| G.over | Pause/fin | Application / statut explicite |
| scene, cam, rend | Three.js | Client |
| AC, noiseBuf | Audio | Client |
| K, stick | Entrées | Client |
| yaw, pitch, fp | Caméra | Client |
| cfg | Préférences et difficulté | Séparer |
| D, R_ | Biomes et espèces | Séparer gameplay et présentation |

## 9. Risques et compromis

1. Wrappers successifs : comprendre tous les comportements ajoutés avant suppression.
2. Simulation liée au rendu : le pas fixe peut changer le ressenti s'il est mal intégré.
3. Hasard mélangé : tests non reproductibles tant que les sources ne sont pas séparées.
4. Pause confondue avec fin : risque de transition incohérente.
5. Priorité des victoires : réorganisation peut changer le gagnant d'un tick où plusieurs conditions sont vraies.
6. Fin différée : distinguer décision Core et délai d'affichage Client.
7. Difficulté appliquée après création : intégrer à l'initialisation sans changer les valeurs.
8. Configuration non validée : paramètres corrompus ou anciens.
9. G.min : statistique, pas règle de victoire.
10. Horloges : performance.now() et animations Client ne doivent pas contaminer le temps Core.

## 10. Invariants à préserver

- même sélection d'espèce et de camp ;
- mêmes valeurs initiales avec la même source aléatoire ;
- même difficulté sur vitesses normales et sprint de l'IA ;
- même pause/reprise du tick ;
- même ordre des règles de victoire ;
- même résultat de fin ;
- mêmes statistiques de fin à comportement équivalent ;
- même distinction entre durée du résultat et durée de simulation.

## 11. Vérifications restant à faire

- Relecture complète des wrappers dans la version actuelle avant migration.
- Mesure de l'impact de la boucle fixe.
- Test pause/reprise pendant actions et cooldowns.
- Vérification des timers et animations parallèles.
- Validation des données de configuration.
- Vérification des branches exactes de fin de dash et de faim.
- Test de redémarrage répété et nettoyage des objets Three.js.

## 12. Optimisation du cycle menu / partie — première étape implémentée

Le applicatione réutilise maintenant les deux modèles animaux entre les phases menu et partie :

- au démarrage, `createMatch()` valide et construit l'état Core avant la reconstruction du décor ;
- les modèles de prévisualisation sont détachés de l'ancienne scène, conservés, puis ajoutés à la scène de partie ;
- au retour au menu, les modèles de partie sont conservés et rattachés à la nouvelle scène ;
- si une espèce change, `updateMenuPreview()` détruit uniquement le modèle devenu obsolète et construit celui de la nouvelle espèce ;
- les identifiants UUID des groupes sont exposés dans les attributs de diagnostic du canvas afin que le test E2E vérifie leur identité avant et après une partie.

Le test navigateur « finishes a match, returns to the menu, and starts a fresh match » vérifie désormais que les deux modèles sont identiques dans l'aperçu initial, le premier match, le menu de retour et le match suivant.

**Limite volontaire de cette étape :** la scène du biome est toujours reconstruite au démarrage et au retour au menu. Les constructeurs de biome intègrent actuellement refuge, zones de dissimulation et parfois végétation dépendant du scénario aléatoire. Mettre la scène en cache sans séparer d'abord ces éléments dynamiques risquerait de désynchroniser le décor visible et les règles de camouflage. La prochaine étape doit isoler le décor statique des éléments liés au scénario, puis mesurer le gain avant de mettre en cache la scène.

Aucun nouveau package n'est requis.
