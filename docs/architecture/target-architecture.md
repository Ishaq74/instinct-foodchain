> **Mise à jour du statut (27 décembre 2026) :** ce document conserve la proposition d'architecture et ses justifications historiques. L'architecture Core / Application / Client est maintenant effectivement présente dans `src/`. Le Core est branché au pilote, Application possède l'horloge fixe et les états explicites, et Client contient les modèles, biomes, contrôles, audio et rendu. Les parties qui décrivent une « cible » restent des principes ou des extensions futures, pas une liste de fichiers à créer. Le point de concentration restant est `src/client/pilot.ts` ; voir [la carte du pilote](../audit/05-client-pilot-map.md).

# Architecture cible — Instinct FoodChain

## 0. Statut

Ce document rassemble la proposition d'architecture issue des audits et des documents de stack.

Le fichier stack.txt fourni au projet indique comme validés : TypeScript, Three.js, Vite, Node.js 26 LTS, pnpm, Vitest et Playwright. La séparation Core / Application / Client / futur Server est la direction architecturale de référence. Les interfaces ci-dessous sont des contrats conceptuels, pas du code existant. L'arborescence est progressive : ne pas créer tous les fichiers immédiatement.

## 1. Objectif et analyse

Le problème principal n'est pas la taille du fichier HTML en elle-même. Le problème est que les règles du jeu, le rendu 3D, les entrées, l'audio, l'interface et le cycle de vie sont entremêlés.

L'objectif est de faire évoluer le prototype sans réécrire silencieusement son gameplay et sans perdre le comportement fonctionnel acquis.

La frontière la plus importante est le Game Core :
- il possède l'état logique de la partie ;
- il applique les règles ;
- il décide des mouvements, actions, perceptions, décisions IA et résultats ;
- il ne sait pas comment un animal est dessiné ou comment un son est joué.

Une règle comme « un animal ne peut pas sprinter si son endurance est insuffisante » doit être testable sans DOM, navigateur ou Three.js.

## 2. Architecture en couches

~~~text
                    Joueur
                      |
                      v
              CLIENT (navigateur)
       entrées / DOM / Three.js / audio / HUD
                      |
               commandes / état
                      v
             APPLICATION
      cycle de vie / boucle fixe / orchestration
                      |
                appelle Core
                      v
               GAME CORE
    état / règles / déplacement / perception / IA
                      |
             réutilisable plus tard
                      v
              SERVER (plus tard)
       autorité de partie / sessions / réseau
~~~

### Game Core

Possède :
- définitions gameplay des espèces ;
- état des animaux et de la partie ;
- zones de dissimulation et refuge sous forme de données simples ;
- mouvement, vol, sprint et endurance ;
- faim, temps et règles de fin ;
- perception, mémoire de cible et vent ;
- actions, attaque, esquive et gel ;
- décisions IA ;
- source aléatoire de simulation injectable.

Ne possède jamais :
- THREE.Mesh, THREE.Scene, caméra ou renderer ;
- document, window, localStorage ;
- AudioContext, lecture audio ou volume ;
- événement clavier, joystick ou pointeur ;
- éléments DOM, HUD ou messages ;
- performance.now() pour mesurer le temps de simulation.

### Application

Possède :
- création et destruction d'une session de partie ;
- orchestration des commandes Client vers Core ;
- boucle de simulation à pas fixe ;
- pause, reprise et transition vers le résultat ;
- traduction des événements Core en demandes de présentation ;
- gestion du temps d'affichage de l'écran de résultat.

Ne possède pas les règles détaillées de capture, perception ou stamina. Elle ne décide pas elle-même du gagnant.

### Client

Possède :
- initialisation Three.js ;
- scène, renderer, caméra, modèles, animations, biomes visuels ;
- clavier, souris, tactile et joystick ;
- HUD, menus, options, résultats ;
- audio, sons et effets visuels ;
- préférences et stockage local ;
- affichage de l'état reçu du Core.

Le Client collecte les intentions utilisateur et les convertit en commandes. Il n'est pas l'autorité finale de la victoire.

### Server — futur

Le serveur autoritaire sera une étape ultérieure :
- création et gestion des sessions ;
- validation des commandes ;
- synchronisation des états ;
- matchmaking et salons ;
- arbitrage des résultats.

Il réutilisera le Game Core. Le Core ne dépendra pas du serveur. Aucun framework réseau ou matchmaking à installer pendant la première extraction.

## 3. Dépendances autorisées

| Module | Peut dépendre de | Ne doit pas dépendre de |
|---|---|---|
| Core | Types et fonctions Core ; source aléatoire injectée | Client, Application, Three.js, DOM, Web APIs, Server |
| Application | Core et ports/adaptateurs nécessaires | Détails internes du rendu ou règles dupliquées |
| Client | Application et contrats publics du Core | Autorité parallèle sur les règles de victoire |
| Server futur | Core et infrastructure serveur | Logique gameplay dupliquée |

Les dépendances pointent vers les règles stables. Le Core est la couche la plus indépendante.

## 4. Modèle de données conceptuel

Ces interfaces sont des exemples de contrats, pas une instruction de les copier telles quelles. Les champs seront confirmés pendant l'implémentation.

### Définition d'espèce

~~~ts
type Team = "predator" | "prey";

interface AnimalDefinition {
  id: string;
  team: Team;
  walkSpeed: number;
  sprintSpeed: number;
  staminaDrain: number;
  sightRange: number;
  canFly: boolean;
}
~~~

Les informations de modèle, palette, proportions et hauteur de caméra vivent dans un catalogue de présentation distinct.

### État d'animal

~~~ts
interface Vector3 {
  x: number;
  y: number;
  z: number;
}

interface AnimalState {
  speciesId: string;
  team: Team;
  position: Vector3;
  angle: number;
  stamina: number;
  actionCooldown: number;
  dashRemaining: number;
  frozenRemaining: number;
  cryCooldown: number;
  currentSpeed: number;
  velocity: Vector3;
  knownTarget: { x: number; z: number; age: number } | null;
}
~~~

mesh et ph ne doivent pas être dans cet état Core. L'orientation ne doit être conservée que si les règles en ont besoin, pas simplement parce que le modèle 3D tourne.

### État de partie

~~~ts
type GameStatus = "running" | "paused" | "finished";

interface GameState {
  status: GameStatus;
  predator: AnimalState;
  prey: AnimalState;
  playerTeam: Team;
  remainingTime: number;
  predatorHunger: number;
  windDirection: number;
  refuge: { x: number; z: number };
  hidingZones: Array<{ x: number; z: number; radius: number }>;
  result: Team | null;
}
~~~

Le futur modèle conserve les données nécessaires aux règles, mais pas meshes, particules, secousses caméra, cadence audio ou messages UI.

### Commandes et événements

Proposition de contrat :

~~~ts
interface PlayerCommand {
  moveX: number;
  moveZ: number;
  run: boolean;
  attack: boolean;
  cry: boolean;
}

type GameEvent =
  | { type: "attack-missed"; hungerAdded: number }
  | { type: "animal-detected"; team: Team }
  | { type: "animal-frozen"; duration: number }
  | { type: "prey-captured" }
  | { type: "game-ended"; winner: Team };
~~~

Ces événements sont une proposition. Éviter un système d'événements trop général si quelques retours explicites suffisent. Le Client peut jouer un son en réponse à un événement, mais le Core n'appelle jamais directement l'audio.

### Source aléatoire

~~~ts
interface RandomSource {
  next(): number;
}
~~~

Le Core reçoit cette dépendance. En test, elle renvoie une séquence connue. Aucun package externe nécessaire pour ce contrat minimal.

## 5. Simulation et pas de temps

La simulation ne doit pas dépendre de la fréquence de rendu.

Proposition :
- Application accumule le temps écoulé ;
- Application appelle le Core avec un pas fixe ;
- Client rend la dernière simulation à la fréquence disponible ;
- interpolation éventuelle reste une responsabilité de présentation ;
- Core ne lit aucune horloge globale.

Le stack propose 60 ticks par seconde. C'est une cible à valider avec tests et profilage. Définir une politique de rattrapage si une frame prend trop de temps pour éviter une boucle de rattrapage infinie.

Le passage d'un dt variable à un pas fixe peut changer le comportement si l'intégration numérique, les cooldowns ou les tirages aléatoires sont mal transposés. Les tests de caractérisation doivent précéder ce changement.


### Premier orchestrateur de frame réellement implémenté

Le contrat conceptuel ci-dessus a maintenant un premier point d'entrée concret : `src/core/game/advance-match-frame.ts`. Il ne remplace pas encore le prototype et ne crée pas une boucle de jeu ; il compose les fonctions Core déjà extraites.

Son ordre est explicite :
1. appliquer le cri du joueur si demandé ;
2. appliquer le signal manuel F ensuite, afin qu'il fixe le flair à 3 secondes même si le cri a aussi été demandé ;
3. avancer le joueur (action éventuelle puis mouvement) ;
4. calculer et avancer l'IA à partir de la position et de la vitesse actualisées du joueur ;
5. avancer les timers de partie ;
6. évaluer la victoire.

Dans le prototype, `act()` précède `cry()`. L'implémentation prépare actuellement les effets du cri avant d'appeler le module qui initialise l'action du joueur. Cet ordre est équivalent pour les champs actuels, car action et cri modifient des champs disjoints et ne se lisent pas mutuellement. Cette indépendance est explicitée dans l'audit gameplay ; si une future règle les couple, la préparation de l'action devra être séparée de l'avancement du mouvement.

L'entrée contient les deux états animaux, leurs définitions, la commande de déplacement du joueur, son action éventuelle, les commandes de cri/flair, le refuge, le vent, les zones de dissimulation, les timers, le delta et une fonction aléatoire. Le résultat contient les états actualisés, les timers, les actions initialisées, les signaux déclenchés, les pénalités de dash et le résultat de victoire.

Le joueur peut incarner l'un ou l'autre camp ; l'orchestrateur vérifie que les définitions sont de rôles opposés. Les champs appartenant à l'appelant (par exemple des identifiants cosmétiques) sont préservés, tandis que les champs de simulation modifiables sont retournés avec leurs types numériques élargis.

Cette fonction n'a pas de dépendance Client, DOM, Three.js ou horloge. Elle ne gère pas la création de partie, le statut running/paused/finished, la boucle à pas fixe, les entrées physiques, les sons ou le rendu. Ces responsabilités appartiennent respectivement à Application et Client. Elle est testée, mais reste non intégrée au prototype.

### Cycle de vie Application réellement implémenté

Le premier contrat Application est maintenant dans `src/application/match-lifecycle.ts`. Il reste volontairement distinct de `MatchState` : Core ne connaît pas les écrans ni la pause.

Les phases sont un type discriminé :
- `playing` contient un `MatchState` actif ;
- `paused` conserve exactement le même `MatchState`, sans faire progresser ses timers ;
- `finished` exige un `VictoryResult` non nul dans le match ;
- `menu` ne contient aucune donnée de simulation.

Les transitions sont explicites : `startMatch()`, `pauseMatch()`, `resumeMatch()`, `advancePlayingMatch()` et `returnToMenu()`. L'avancement n'accepte qu'un état `playing` ; il délègue à `advanceMatchState()` et passe automatiquement à `finished` quand Core déclare une victoire. Le Client reste responsable de la durée d'affichage du résultat puis appelle `returnToMenu()`.

Le prototype confirme une pause liée à l'ouverture du panneau d'options : `G.over` arrête la simulation et le booléen `paused` permet de la reprendre à la fermeture. La fin de partie affiche d'abord le résultat, puis le wrapper historique revient au menu après un délai de deux secondes. Le nouveau modèle sépare ces cas sans reproduire le booléen ambigu `G.over`.

La sélection du biome et des espèces, la génération du monde, le compte à rebours visuel avant le duel et la présentation des écrans restent côté Client. La boucle fixe n'est pas encore implémentée.

## 6. Arborescence progressive

~~~text
src/
  main.ts

  core/
    data/
      animals.ts
      biomes.ts
    model/
      Animal.ts
      GameState.ts
    systems/
      MovementSystem.ts
      PerceptionSystem.ts
      CombatSystem.ts
      PredatorAISystem.ts
      VictorySystem.ts
    simulation/
      createGame.ts
      stepGame.ts
    random/
      RandomSource.ts

  application/
    GameController.ts
    FixedGameLoop.ts

  client/
    input/
      InputController.ts
    rendering/
      Scene.ts
      Renderer.ts
      Camera.ts
      AnimalView.ts
      EnvironmentView.ts
    audio/
      AudioManager.ts
    ui/
      HUD.ts
      Menu.ts
      Options.ts
    storage/
      SettingsStorage.ts

tests/
  core/
  integration/
  browser/
~~~

Ne pas créer immédiatement tous ces fichiers. Un fichier n'existe que lorsqu'une responsabilité réelle et suffisamment distincte le justifie. Regrouper au début est acceptable si une séparation supplémentaire n'apporte pas de clarté.

Le projet reste un seul projet, pas un monorepo.

## 7. Choix technologiques

Choix rapportés comme validés dans stack.txt :

| Technologie | Rôle | Raison |
|---|---|---|
| TypeScript | Langage client et gameplay | Typage strict et partage futur du Core |
| Three.js | Moteur 3D | Conservation de l'investissement existant |
| Vite | Build et serveur de développement | Socle Web léger |
| Node.js 26 LTS | Environnement et futur serveur | Runtime LTS retenu |
| pnpm | Gestionnaire de paquets | Choix du projet |
| Vitest | Tests unitaires Core | Tests rapides du gameplay |
| Playwright | Tests navigateur | Validation dans un vrai navigateur |

Le stack mentionne aussi ESLint, Prettier et GitHub Actions dans la phase qualité. Leur installation doit intervenir quand la configuration du socle est définie, avec une explication de leur rôle.

### Three.js et renderer

- Le prototype utilise Three.js r128 via CDN.
- Le stack propose de migrer vers une version stable actuelle installée avec pnpm.
- WebGLRenderer est le choix de première version structurée.
- WebGPU est reporté.
- Les adaptations shader via onBeforeCompile doivent être recensées et testées avant montée de version.
- Une mise à jour Three.js n'est pas une simple opération de version : vérifier API, shaders, matériaux, ombres, performances et rendu visuel.

### Ce qu'on n'ajoute pas maintenant

| Technologie / approche | Position | Justification |
|---|---|---|
| React / Vue | Non retenus actuellement | DOM simple suffisant ; pas de besoin démontré. |
| Rust / WebAssembly | Reporté | À envisager seulement si profilage CPU le justifie. |
| Redis / Kubernetes | Non retenus | Infrastructure prématurée. |
| ECS complet | Reporté | Systèmes gameplay simples suffisants au départ. |
| Colyseus | Reporté | À évaluer lors du chantier multijoueur. |

Aucune dépendance par habitude ou pour suivre une mode.

## 8. Stratégie de migration

1. Préserver le prototype et sa référence.
2. Installer un socle minimal TypeScript/Vite.
3. Vérifier build et rendu.
4. Établir tests et conventions.
5. Extraire les données gameplay.
6. Séparer état logique et objets de présentation.
7. Extraire les règles et systèmes un par un.
8. Introduire la simulation indépendante.
9. Reconnecter le Client.
10. Comparer au prototype avant suppression de l'ancien chemin.

## 9. Risques architecturaux

- déplacer une fonction avec ses effets de bord au lieu d'extraire ses règles ;
- confondre description de catalogue et capacité codée ;
- perdre l'ordre de priorité des victoires ;
- modifier le comportement par changement de fréquence de tick ;
- oublier les wrappers tardifs de start, end, world ou model ;
- utiliser Math.random directement dans le Core ;
- faire dépendre le Core de Three.js ou du DOM ;
- créer trop de fichiers ou des abstractions prématurées ;
- supprimer le prototype avant validation.

## 10. Critères d'acceptation

- Core testable dans Node sans DOM ni WebGL ;
- Core n'importe pas Three.js ;
- mêmes commandes et tirages aléatoires produisent les mêmes résultats ;
- Client affiche l'état sans décider de la victoire ;
- pause et fin sont des statuts distincts ;
- règles historiques principales couvertes par des tests ;
- prototype de référence consultable jusqu'à validation de la migration.


### Horloge de simulation fixe — premier contrat Application

Le module `src/application/fixed-step-clock.ts` convertit un temps écoulé variable en un nombre borné de pas de simulation fixes. Il ne planifie pas les frames et n'appelle pas le Core : le pilote Client fournit le temps écoulé, puis exécute `steps` appels avec `FIXED_STEP_SECONDS`.

Règles implémentées :
- fréquence cible : 60 pas par seconde (`1 / 60` seconde par pas) ;
- temps accepté par image plafonné à 50 ms, soit au plus trois pas de simulation ;
- temps excédentaire explicitement retourné dans `droppedSeconds`, plutôt que rattrapé sans limite ;
- reliquat conservé dans `accumulatorSeconds` ;
- `interpolationAlpha` expose la fraction du pas restant pour une interpolation de rendu ultérieure ;
- entrées invalides (temps négatif, non fini ou accumulateur hors intervalle) rejetées.

Quand la partie est en pause ou terminée, le pilote ne doit pas appeler le Core. Il doit également ne pas accumuler le temps mural écoulé pendant cette période ; au retour en jeu, il repart avec le reliquat valide, sans rattrapage de la pause. La gestion de visibilité de l'onglet et le branchement à la boucle du navigateur restent à traiter dans le Client.

Le plafonnement de 50 ms reprend la borne haute du `dt` historique du prototype. Le passage à 60 Hz rend les mises à jour régulières, mais le nombre de tirages aléatoires par seconde peut différer du prototype : ce comportement devra être vérifié lors de l'intégration et des tests de caractérisation.


### Préparation du branchement de la boucle fixe

La relecture du prototype précise les contraintes appliquées par le pilote Client :

- La boucle active historique est `rend.setAnimationLoop` ; elle calcule `dt = clamp((t - last) / 1000, 0.001, 0.05)`, appelle `update(dt)` si une partie existe et n'est pas en pause, puis rend la scène.
- Une seconde boucle `requestAnimationFrame` gère des éléments de présentation et des statistiques. Elle ne doit pas être confondue avec la simulation.
- `update(dt)` échantillonne des commandes maintenues (déplacement, sprint) et consomme aussi des commandes ponctuelles (attaque/esquive, cri, signal F, changement de vue) en les remettant à zéro. Avec plusieurs ticks dans une même image, les commandes maintenues doivent être appliquées à chaque tick, tandis qu'une commande ponctuelle ne doit être consommée qu'une fois.
- La pause historique est déclenchée par le panneau d'options. Le cycle de vie Application représente désormais explicitement cette pause.
- La boucle de simulation historique ne teste pas `document.hidden` avant son avancement. Le navigateur peut ralentir les callbacks en arrière-plan ; le nouveau pilote ne devra pas transformer ce temps d'absence en rattrapage massif.

Politique appliquée par le pilote Client : à l'entrée en pause ou lorsque le document devient caché, ne plus fournir de temps écoulé à l'horloge ; à la reprise ou au retour au premier plan, réinitialiser la référence temporelle du pilote pour ignorer le temps passé hors simulation. Le reliquat inférieur à un tick est conservé. Cela ne force pas une pause de partie lors du changement d'onglet : cela suspend simplement l'avancement local jusqu'au retour.

L'interpolation n'est pas encore implémentée. Si elle est ajoutée, le Client devra conserver les deux derniers états de présentation et utiliser `interpolationAlpha`, sans modifier l'état autoritaire Core.

Le contrat d'entrée est maintenant implémenté dans `src/application/match-input.ts`. Le pilote Application peut donc préparer un snapshot distinct de commandes maintenues et ponctuelles avant de distribuer les ticks.


### Contrat des entrées pour les ticks fixes

Le module `src/application/match-input.ts` définit le contrat qui prépare les commandes du joueur pour un tick de simulation :

- `MatchHeldInput` contient le déplacement. Ce snapshot est réutilisé à chaque tick exécuté pendant une image rendue.
- `MatchOneShotInput` contient une action éventuelle, le cri et le signal manuel. Ces commandes ne sont transmises qu'au premier tick.
- `MatchInputSnapshot` regroupe les deux catégories sans les fusionner.
- `createMatchTickInput(snapshot, isFirstTick)` construit l'entrée attendue par `advanceMatchState()`. Pour les ticks suivants, l'action est omise et les deux indicateurs ponctuels sont faux.

Cette fonction est pure et ne consomme ni ne modifie le snapshot. C'est intentionnel : si l'horloge ne produit aucun tick, le Client doit conserver les commandes ponctuelles en attente et les présenter comme commandes du premier tick à la prochaine image. Après l'exécution d'au moins un tick, il devra retirer ces commandes de son tampon. La collecte des événements clavier/souris et la gestion du tampon restent côté Client.

Le contrat ne crée pas de système d'événements générique et ne duplique pas les types du Core : il réutilise `AnimalMovementCommand` et `AnimalActionRequest`. Les changements de vue restent une commande de présentation Client et ne sont donc pas inclus dans les entrées de simulation.


### Orchestration Application de plusieurs ticks fixes

Le module `src/application/advance-match-fixed-steps.ts` relie maintenant le contrat d'entrée à l'avancement Core :

- il reçoit le nombre entier de ticks calculé par l'horloge Application ;
- il réutilise les commandes maintenues à chaque tick ;
- il transmet les commandes ponctuelles au premier tick exécuté seulement ;
- si zéro tick est disponible, il retourne sans modifier l'état et indique que les commandes ponctuelles ne sont pas consommées ;
- il conserve chaque résultat de frame dans l'ordre, afin que le Client puisse traiter les événements de présentation produits par un tick antérieur ;
- il arrête immédiatement la boucle lorsqu'une victoire est enregistrée ;
- il utilise exactement `FIXED_STEP_SECONDS` et injecte la source aléatoire dans chaque avancement Core.

Le résultat expose `executedSteps` et `oneShotConsumed`. Le Client garde donc son snapshot ponctuel tant qu'aucun tick ne l'a consommé, puis vide son tampon après le premier tick exécuté. Si la partie est déjà terminée, aucun tick ni aucune commande ne sont traités.

Ce module n'accède ni à l'horloge murale, ni au navigateur, ni aux périphériques. Il ne planifie pas les frames et ne remplace pas le pilote Client : il exécute seulement un nombre de ticks déjà calculé. La borne de trois ticks par frame reste garantie par l'utilisation de `advanceFixedStepClock()`, qui plafonne le temps accepté à 50 ms.


### Validation du scénario de victoire multi-ticks

Le premier scénario de test de l'arrêt anticipé plaçait le prédateur et la proie à une unité de distance. Cette configuration laissait à l'IA de la proie assez de marge pour s'éloigner pendant son propre tick avant l'évaluation de la capture. Le test supposait donc à tort que la capture était acquise avant l'exécution du moteur.

Le fixture a été rendu déterministe en plaçant initialement les deux animaux au même point. La proie peut encore effectuer son déplacement IA sur le tick, mais sa distance reste très inférieure au seuil de capture. Le test vérifie alors bien le comportement visé par Application : une victoire enregistrée au premier tick empêche les quatre ticks restants d'être exécutés. Aucune règle de gameplay ni aucun seuil de capture n'a été modifié.

### Premier raccordement Client à la simulation fixe

Le module `src/client/advance-client-match-frame.ts` constitue le premier adaptateur de frame Client, volontairement sans DOM ni Three.js. Il compose les contrats existants sans déplacer de règle gameplay :

1. il reçoit le temps mural écoulé fourni par le pilote navigateur ;
2. il ne convertit ce temps en ticks que si l'état Application est `playing` ;
3. il appelle `advanceFixedStepClock()`, puis `advanceMatchFixedSteps()` ;
4. il conserve le reliquat inférieur à un tick pour la prochaine image ;
5. il promeut un état dont Core a enregistré la victoire vers `finished` ;
6. il retourne les frames exécutées afin que le rendu puisse traiter les événements dans leur ordre.

En menu, pause ou fin, il ne consomme aucun temps et ne déclenche aucun tick. Le reliquat déjà accumulé est conservé. Le pilote navigateur réinitialise son horodatage de référence à la reprise ou au retour d'un onglet masqué : conserver le reliquat ne signifie pas ajouter le temps passé en arrière-plan.

Le module ne lit pas lui-même `performance.now()`, ne programme pas de `requestAnimationFrame` et ne manipule pas le clavier. Il reste donc déterministe et testable dans Vitest. Le Client conserve ses commandes ponctuelles tant que `oneShotConsumed` vaut `false`, puis les retire après consommation. Les commandes maintenues sont échantillonnées à chaque image.

Le pilote `index.html` relie maintenant cet adaptateur à une scène Three.js minimale, aux commandes clavier/souris, à une caméra, à un HUD, à la pause et à la visibilité de l'onglet. Il valide une première tranche jouable gazelle contre lionne, sans prétendre remplacer les modèles, les biomes, les sons ou l'interface du jeu final. Le prototype historique `prototype.html` demeure inchangé.

Le raccordement Client retourne également la même référence d'état Application lorsqu'une frame ne produit aucun tick. Seul le reliquat de l'horloge évolue alors. Cela évite une nouvelle enveloppe d'état et des mises à jour de présentation inutiles ; aucune commande ponctuelle n'est consommée.


### Collecte des commandes clavier côté Client

Le module `src/client/keyboard-match-input.ts` traduit les codes clavier en `MatchInputSnapshot`, sans dépendre du DOM :

- les touches de déplacement et Maj restent actives jusqu'à leur relâchement ; W/A/S/D, Z/Q/S/D et les flèches sont acceptés pour couvrir les dispositions QWERTY et AZERTY ; le déplacement est exprimé dans les axes du monde à partir du lacet de caméra ;
- E (cri), F (flair) et Espace (action) sont des commandes ponctuelles conservées jusqu'à confirmation de consommation par `advanceClientMatchFrame()` ;
- une action Espace est construite une seule fois tant qu'une commande précédente reste en attente : sa direction ou son côté d'esquive ne change donc pas entre deux images sans tick ;
- V est un changement de présentation et peut être consommé indépendamment d'un tick ;
- `releaseAllHeldKeys()` permet au contrôleur navigateur de neutraliser les touches maintenues lors d'un blur ou d'une suspension, sans effacer les commandes ponctuelles déjà en attente.

`createPlayerAction()` reproduit le contrat observé : le prédateur attaque dans la direction de visée fournie par la caméra ; la proie choisit un côté d'esquive avec une source aléatoire injectée. Le module ne lit pas lui-même les événements DOM, ne joue aucun son et ne modifie pas le Core. Les tests couvrent les axes, les touches maintenues, les commandes ponctuelles, leur persistance, la libération des touches et les deux rôles d'action.


## Pilote navigateur isolé

La page `index.html` est une entrée Vite distincte de l'ancien `prototype.html`. Elle sert à valider l'intégration Client sans remplacer le prototype historique.

- `src/client/create-pilot-match.ts` compose un scénario déterministe gazelle (joueur) contre lionne (IA), à partir du catalogue Core et de `createMatchState()`. Les positions, le refuge et les zones de camouflage sont définis une seule fois dans ce module ; la scène réutilise les mêmes constantes pour aligner les repères visuels sur les règles de perception. Le vent est fourni explicitement.
- `src/client/pilot.ts` crée la scène Three.js, collecte les événements clavier/souris, appelle `advanceClientMatchFrame()` depuis la boucle de rendu et affiche l'état renvoyé. Il n'implémente aucune règle de déplacement, de perception ou de victoire.
- Le pas fixe reste à 60 Hz et le plafonnement de 50 ms est conservé. Les commandes ponctuelles ne sont acquittées que si l'adaptateur confirme qu'un tick les a consommées.
- Échap ou le bouton Pause utilisent `pauseMatch()` / `resumeMatch()`. Quand l'onglet est masqué ou la fenêtre perd le focus, les touches maintenues sont libérées et l'horodatage est réinitialisé ; le temps passé hors écran n'est pas injecté dans la simulation.
- V bascule entre deux distances de caméra. Le clic dans la scène demande le verrouillage du pointeur pour orienter la caméra à la souris.
- La scène est volontairement une représentation de validation : terrain simple, silhouettes géométriques et zones d'herbe visibles. Les modèles animaux finaux, les biomes détaillés, les sons, les contrôles tactiles et l'interpolation ne font pas partie de ce pilote.

### Vérification manuelle du pilote

Lancer `pnpm dev`, ouvrir `/index.html`, puis vérifier :
1. le bouton démarre un match et le HUD affiche endurance, faim et temps ;
2. ZQSD / flèches déplacent la gazelle relativement à la caméra, Maj active le sprint ;
3. Espace déclenche l'esquive, E le cri, F le flair et V change la distance de caméra ;
4. Échap et le bouton Pause arrêtent le temps ; Reprendre ne provoque aucun saut de position ;
5. masquer puis réafficher l'onglet ne provoque aucun rattrapage temporel ;
6. la lionne poursuit la gazelle et la victoire affiche un résultat ;
7. `prototype.html` continue de servir l'ancien prototype inchangé.

La page pilote est également incluse dans le build multi-page Vite. Elle ne doit pas devenir l'entrée principale tant que ces vérifications manuelles n'ont pas été effectuées.


## 7. Modèles 3D des animaux — implémentation actuelle

Le catalogue de présentation des animaux est maintenant organisé par espèce dans
`src/client/animals/<species>/model.ts`. Chaque module exporte son constructeur
(`createLionessModel()`, `createFalconModel()`, etc.) et fournit les données qui
décrivent réellement cette espèce. Le point d'entrée public
`src/client/animals/create-animal-model.ts` ne fait que distribuer l'identifiant
vers le constructeur correspondant.

Les quatorze constructeurs présents sont : lionne, guépard, gazelle, zèbre,
faucon, renard, lapin, loup, lynx, cerf, lièvre, fennec, aigle royal et gerboise.
Aucun animal jouable n'est laissé dans un registre partiel ou dans un constructeur
par défaut silencieux.

L'assemblage est séparé selon trois responsabilités explicites :
- `animal-model-config.ts` définit le contrat de configuration des oiseaux et
  des quadrupèdes ;
- `create-animal-model-context.ts` prépare le groupe, les matériaux partagés,
  les utilitaires de géométrie et les registres de géométries/pivots possédés ;
- `create-bird-animal-model.ts` et
  `create-quadruped-animal-model.ts` construisent chacun leur anatomie et
  conservent leurs pivots animés ;
- `create-animal-model.ts` valide la configuration, choisit le builder,
  fusionne les parties statiques et expose l'animation ainsi que la libération
  des géométries.

Les quadrupèdes déclarent leurs proportions, couleurs, motifs, particularités
de queue, marques des membres et paramètres de locomotion dans leur
`QuadrupedShape`. Les oiseaux déclarent leur plumage, leur échelle et leurs
accents de couleur dans leur présentation. Les espèces qui ont des détails de
tête propres fournissent leur builder dédié ; les détails communs, comme les
vibrisses et les touffes de joues, restent des fonctions réutilisables.

Les builders ne déduisent aucune particularité visuelle du nom de l'espèce.
Ils appliquent les données de présentation reçues. L'identifiant sert à nommer
le modèle et à signaler une configuration absente, pas à choisir arbitrairement
une couleur, une queue ou une animation.

Les géométries statiques du corps et de la tête sont fusionnées séparément afin
de conserver le pivot de tête animé. Les quatre pivots de jambes des
quadrupèdes et les deux pivots d'ailes des oiseaux restent indépendants pour
l'animation. Les matériaux de surface et de détails restent mutualisés ; chaque
modèle libère uniquement les géométries qu'il possède.

La suite `tests/client/create-animal-model.test.ts` couvre les quatorze espèces,
les détails distinctifs, les pivots, les animations de vol et de bond, les
géométries fusionnées, le partage des matériaux et le comportement de la
fusion en cas d'échec. Les nombres de meshes attendus sont vérifiés sur un
quadrupède et un oiseau représentatifs ; cela ne remplace pas un profilage FPS
dans un navigateur réel ni une comparaison visuelle sur les quatre biomes.
