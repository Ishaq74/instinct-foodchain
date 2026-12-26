# État du projet — Instinct FoodChain

Dernière mise à jour : 26 décembre 2026.

## 1. Références et règle de migration

- Dépôt : `Ishaq74/instinct-foodchain`, branche `main`.
- `index.html` est le prototype historique et la référence fonctionnelle/visuelle.
- `pilot.html` est le point d'entrée expérimental de la nouvelle application Client.
- Le pilote ne remplace pas encore le prototype. Aucun renommage de point d'entrée ni suppression de `pilot.html` n'est autorisé avant une validation de parité suffisamment complète.

## 2. Architecture réellement en place

- **Core** : règles de simulation TypeScript indépendantes de Three.js et du DOM.
- **Application** : cycle de vie du match, contrat des entrées et orchestration des ticks fixes.
- **Client** : adaptateurs clavier/tactile, rendu Three.js, interface, localisation et configuration des commandes du pilote.
- **Prototype** : reste autonome dans `index.html`.

Le Core est déjà branché au pilote. La chaîne exécutée par celui-ci passe par `advanceClientMatchFrame()`, `advanceMatchFixedSteps()`, `advanceMatchState()` et `advanceMatchFrame()`, puis les systèmes de déplacement, d'IA, de timers et de victoire. Les extractions décrites comme « non intégrées au prototype » dans l'audit gameplay ne sont pas branchées à l'ancien `index.html), mais elles sont utilisées par le nouveau pilote.

## 3. Fonctionnalités du pilote en place

| Domaine | État actuel |
|---|---|
| Simulation Core | Branchée au pilote ; règles de déplacement, actions, IA, timers et victoire exécutées par la boucle de simulation. |
| Horloge | Ticks fixes indépendants du rendu ; les commandes ponctuelles ne sont consommées qu'au premier tick concerné. |
| Cycle de vie | Menu, partie, pause et fin de partie gérés côté Application. |
| Entrées clavier | Branchées : ZQSD, WASD, flèches et commandes ponctuelles. |
| Entrées tactiles | Joystick analogique, boutons d'action et glissement caméra ; validation en émulation navigateur, appareil réel restant à vérifier. |
| Sélection d'espèces | Gazelle ou zèbre pour le joueur-proie ; lionne ou guépard pour le prédateur IA. Les rôles restent fixes et les choix sont limités à la savane. |
| Simulation des espèces | Les définitions Core sélectionnées sont transmises au match. |
| Rendu des animaux | Modèles distincts pour les quatre espèces actuellement sélectionnables de la savane ; les sept silhouettes historiques disponibles dans le prototype sont portées dans la factory Client, avec locomotion des membres, battement des ailes et bond du lapin. Les espèces des autres biomes ne sont pas encore sélectionnables dans le pilote. |
| Environnement | Scène de savane avec ciel shader, sol texturé et décor instancié ; les trois autres biomes ne sont pas migrés. |
| Présentation | HUD, messages, pause et écran de résultat présents ; rochers, touffes d'herbe, acacias et rochers lointains migrés en instances ; balancement des herbes et 300 poussières ambiantes migrés ; flair directionnel à 14 particules piloté par le Core ; introduction pré-match de 3,8 s avec approche, pose d'impact et caméra orbitale/secouée ; audio synthétisé branché aux actions, cris, flair, impact, proximité et résultats ; volume global réglable depuis le menu et persisté localement ; résolution de rendu adaptative fondée sur des fenêtres de 60 images, avec réduction après deux fenêtres lentes et récupération après six fenêtres rapides ; parité complète non atteinte. |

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
- Présentation de la savane : `src/client/biomes/savanna-presentation.ts` centralise les paramètres visuels, dont les 300 particules ambiantes ; `create-savanna-atmosphere.ts` crée et anime les poussières flottantes indépendamment du Core ; `create-savanna-environment.ts` assemble la scène ; `create-savanna-sky.ts` construit le dégradé shader et son halo solaire ; `create-savanna-ground.ts` construit le sol subdivisé, ses couleurs de sommets et sa texture procédurale. `create-savanna-decor.ts` ajoute les lots instanciés de rochers, touffes d'herbe, acacias et rochers lointains. Les textures et éléments décoratifs utilisent des graines locales déterministes, indépendantes du hasard de simulation.
- Catalogue de sélection : limité aux quatre espèces de savane et aux rôles proie/prédateur actuels.
- Modèles : `create-animal-model.ts` reconstruit les silhouettes historiques de la lionne, du guépard, de la gazelle, du zèbre, du faucon, du renard et du lapin. Le pilote instancie les modèles de la gazelle, du zèbre, de la lionne ou du guépard selon la sélection ; la marche/course, les ailes du faucon et le bond du lapin sont animés côté Client.
- Biomes : prairie, forêt et désert non reconstruits.
- Animations et effets : le balancement des touffes d'herbe, les 300 particules ambiantes, la locomotion des modèles animaux, les ailes du faucon, le bond du lapin, le flair directionnel à 14 particules et l'introduction cinématique de confrontation sont migrés dans leurs modules Client. Les effets audio synthétiques historiques sont branchés via le service audio dédié.
- Audio : `src/client/audio/create-match-audio.ts` reconstruit avec Web Audio API les sons synthétiques historiques (attaques/esquives, cris, flair, impact de confrontation, battement de proximité, course, ambiance discrète et résultat). Le contexte est créé à la première action utilisateur, suspendu à la pause et isolé du hasard Core. Un gain maître contrôle le volume de tous les sons ; le curseur du menu persiste sa valeur dans `localStorage`. Les autres préférences audio et une validation d'écoute sur appareils réels restent à faire.
- Interface et options : volume, sensibilité caméra, difficulté IA, ambiance jour/crépuscule/nuit, exposition, ombres et résolution adaptative migrés. `src/client/graphics/adaptive-render-quality.ts` ajuste uniquement l'échelle de résolution du rendu à partir des durées `requestAnimationFrame` : 60 images par fenêtre, seuil lent de 20 ms, seuil rapide de 17,5 ms, deux fenêtres lentes pour réduire par pas de 10 % (plancher 70 %), six fenêtres rapides pour remonter (plafond 100 %). Les pauses longues supérieures à 100 ms sont ignorées. `src/client/localization.ts` porte les traductions historiques du prototype en français, anglais, espagnol et arabe, avec direction RTL pour l'arabe. `src/client/keyboard-bindings.ts` porte les neuf commandes configurables, le remplacement avec échange en cas de conflit, la sauvegarde locale et l'import des anciens réglages `bind/lab`. Le lot de localisation et de remappage vient d'être ajouté et attend sa validation locale.
- Comparaison : les parcours complets du prototype et du pilote doivent encore être comparés.

Les fonctions annoncées dans le README sont une vision produit, pas une preuve d'implémentation. En particulier, le multijoueur, le matchmaking, les salons privés, la progression et les capacités générales à débloquer restent futurs ou non démontrés dans le code audité.

## 6. Validation

Le développeur a confirmé localement que le commit `1d0f81eaf5c53b158613d79e10c12cf58180a0fd` et les lots précédents étaient entièrement verts :
- `pnpm exec tsc --noEmit` : aucune erreur TypeScript ;
- `pnpm test` : 38 fichiers et 258 tests réussis ;
- `pnpm test:e2e` : 12 scénarios sur 12 réussis, dont la fin de partie, le retour au menu et le démarrage d'une nouvelle partie ;
- `pnpm build` : réussi, avec un avertissement de chunk Three.js supérieur au seuil de 500 kB.

Le lot suivant — localisation en quatre langues et remappage des commandes — a été ajouté après cette validation. Ses nouveaux tests unitaires et E2E restent à confirmer localement. Les vérifications automatisées ne démontrent pas à elles seules la parité visuelle et fonctionnelle complète avec `index.html`, ni le comportement sur appareil tactile réel.

## 7. Prochaine séquence de migration

1. Valider localement la localisation et le remappage des commandes, notamment le changement de langue en direct, la persistance, l'import historique et le déplacement avec une touche reconfigurée.
2. Vérifier l'écoute audio sur navigateur et appareil tactile, puis compléter les préférences encore absentes.
3. Étendre la sélection seulement lorsqu'un biome et ses espèces sont réellement pris en charge par le Client.
4. Migrer les environnements et les modèles, un biome à la fois.
5. Comparer les parcours complets prototype/pilote.
6. Décider seulement après cette validation du futur point d'entrée principal et du devenir de `pilot.html`.

Le contrat `PilotScenario` et les données de `savannaPilotScenario` sont définis dans `src/client/scenarios/savanna-pilot.ts`. Ils ne contiennent ni objets Three.js ni état Core mutable. `createPilotMatch()` construit l'état Core à partir de ces données ; le rendu réutilise uniquement les coordonnées de refuge et de zones utiles à sa scène. La configuration reste déterministe. Aucun nouveau paquet n'est ajouté.
