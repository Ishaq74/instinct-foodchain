# État du projet — Instinct FoodChain

Dernière mise à jour : 25 décembre 2026.

## 1. Références et règle de migration

- Dépôt : `Ishaq74/instinct-foodchain`, branche `main`.
- `index.html` est le prototype historique et la référence fonctionnelle/visuelle.
- `pilot.html` est le point d'entrée expérimental de la nouvelle application Client.
- Le pilote ne remplace pas encore le prototype. Aucun renommage de point d'entrée ni suppression de `pilot.html` n'est autorisé avant une validation de parité suffisamment complète.

## 2. Architecture réellement en place

- **Core** : règles de simulation TypeScript indépendantes de Three.js et du DOM.
- **Application** : cycle de vie du match, contrat des entrées et orchestration des ticks fixes.
- **Client** : adaptateurs clavier/tactile, rendu Three.js et interface du pilote.
- **Prototype** : reste autonome dans `index.html`.

Le Core est déjà branché au pilote. La chaîne exécutée par celui-ci passe par `advanceClientMatchFrame()`, `advanceMatchFixedSteps()`, `advanceMatchState()` et `advanceMatchFrame()`, puis les systèmes de déplacement, d'IA, de timers et de victoire. Les extractions décrites comme « non intégrées au prototype » dans l'audit gameplay ne sont pas branchées à l'ancien `index.html), mais elles sont utilisées par le nouveau pilote.

## 3. Fonctionnalités du pilote validées

| Domaine | État actuel |
|---|---|
| Simulation Core | Branchée au pilote ; règles de déplacement, actions, IA, timers et victoire exécutées par la boucle de simulation. |
| Horloge | Ticks fixes indépendants du rendu ; les commandes ponctuelles ne sont consommées qu'au premier tick concerné. |
| Cycle de vie | Menu, partie, pause et fin de partie gérés côté Application. |
| Entrées clavier | Branchées : ZQSD, WASD, flèches et commandes ponctuelles. |
| Entrées tactiles | Joystick analogique, boutons d'action et glissement caméra ; validation en émulation navigateur, appareil réel restant à vérifier. |
| Sélection d'espèces | Gazelle ou zèbre pour le joueur-proie ; lionne ou guépard pour le prédateur IA. Les rôles restent fixes et les choix sont limités à la savane. |
| Simulation des espèces | Les définitions Core sélectionnées sont transmises au match. |
| Rendu des animaux | Meshes génériques temporaires ; modèles spécifiques à chaque espèce non migrés. |
| Environnement | Scène de savane avec ciel shader, sol texturé et décor instancié ; les trois autres biomes ne sont pas migrés. |
| Présentation | HUD, messages, pause et écran de résultat présents ; rochers, touffes d'herbe, acacias et rochers lointains migrés en instances ; parité complète avec le prototype non atteinte. |

## 4. Core et catalogue de données

Le catalogue Core contient les définitions des espèces réparties par biome. La disponibilité d'une définition dans le catalogue ne signifie pas que l'espèce est déjà jouable dans le Client : son biome, son modèle, ses animations et ses contrôles doivent également être pris en charge.

Les modules Core extraits couvrent notamment :
- distance horizontale, camouflage et détection ;
- locomotion, endurance, dash, vol et actions ;
- décision et exécution de l'IA ;
- cri et effets gameplay associés ;
- état initial, timers, conditions de victoire et progression d'une frame.

Le détail de la parité des fonctions historiques et des limites restantes est dans `docs/audit/04-function-parity.md`. Les règles historiques détaillées sont dans `docs/audit/02-gameplay-rules.md`.

## 5. Écarts connus avant parité prototype

- Génération du scénario : `src/client/scenarios/savanna-pilot.ts` centralise les coordonnées de départ, le refuge, le vent et les zones de camouflage. Le scénario reste déterministe ; la génération aléatoire historique n'est pas encore migrée.
- Présentation de la savane : `src/client/biomes/savanna-presentation.ts` centralise les paramètres visuels ; `create-savanna-environment.ts` assemble la scène ; `create-savanna-sky.ts` construit le dégradé shader et son halo solaire ; `create-savanna-ground.ts` construit le sol subdivisé, ses couleurs de sommets et sa texture procédurale. `create-savanna-decor.ts` ajoute les lots instanciés de rochers, touffes d'herbe, acacias et rochers lointains. Les textures et éléments décoratifs utilisent des graines locales déterministes, indépendantes du hasard de simulation.
- Catalogue de sélection : limité aux quatre espèces de savane et aux rôles proie/prédateur actuels.
- Modèles : animaux rendus avec des meshes génériques.
- Biomes : prairie, forêt et désert non reconstruits.
- Animations et effets : locomotion détaillée, ailes, saut, flair directionnel, particules et confrontation à migrer.
- Audio : système historique non migré intégralement.
- Interface et options : difficulté, réglages graphiques, ambiance, volume, sensibilité, raccourcis, langue et préférences à migrer.
- Comparaison : les parcours complets du prototype et du pilote doivent encore être comparés.

Les fonctions annoncées dans le README sont une vision produit, pas une preuve d'implémentation. En particulier, le multijoueur, le matchmaking, les salons privés, la progression et les capacités générales à débloquer restent futurs ou non démontrés dans le code audité.

## 6. Validation

Après le commit `607f2ce`, le développeur a confirmé que les vérifications locales demandées étaient toutes passées :
- `pnpm exec tsc --noEmit`
- `pnpm test`
- `pnpm test:e2e`
- `pnpm build`

Le développeur a confirmé que les vérifications locales passaient après le commit `d3d03a0` (restauration du setup caméra et extraction de scène). Le développeur a confirmé que les vérifications locales passaient après le commit `18ee2d0` (migration du décor instancié). Le commit courant du ciel shader et du sol texturé reste à valider localement. Les tests automatisés prouvent les contrats qu'ils couvrent ; ils ne démontrent pas à eux seuls la parité visuelle et fonctionnelle complète avec `index.html`.

## 7. Prochaine séquence de migration

1. Poursuivre la migration de la présentation de la savane : végétation animée, particules et modèles spécifiques aux espèces.
2. Étendre la sélection seulement lorsqu'un biome et ses espèces sont réellement pris en charge par le Client.
3. Migrer les environnements et les modèles, un biome à la fois.
4. Migrer animations, effets, caméra, audio, options et préférences.
5. Comparer les parcours complets prototype/pilote.
6. Décider seulement après cette validation du futur point d'entrée principal et du devenir de `pilot.html`.

Le contrat `PilotScenario` et les données de `savannaPilotScenario` sont définis dans `src/client/scenarios/savanna-pilot.ts`. Ils ne contiennent ni objets Three.js ni état Core mutable. `createPilotMatch()` construit l'état Core à partir de ces données ; le rendu réutilise uniquement les coordonnées de refuge et de zones utiles à sa scène. La configuration reste déterministe. Aucun nouveau paquet n'est ajouté.
