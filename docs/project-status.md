# État du projet — Instinct FoodChain

Dernière mise à jour : 25 décembre 2026.

## 1. Référence

- Dépôt : Ishaq74/instinct-foodchain
- Fichier du prototype : index.html
- SHA du blob relu sur la branche par défaut : 08bebf2faf2556c2c24867fced77dbd74273d8ff
- Taille rapportée et retrouvée lors de l'audit : 73 239 caractères.
- Organisation rapportée : 668 lignes, trois blocs JavaScript classiques.
- Le prototype est conservé comme référence historique.

## 2. État de progression

| Domaine | État | Détail |
|---|---|---|
| Vision produit | Documentée | README racine décrit l'ambition et les fonctionnalités visées. |
| Prototype de référence | Sauvegardé | Parcours manuel rapporté : menu, sélection, démarrage, contrôles, pause, fin et retour menu. |
| Stack TypeScript / Vite | En place | Node.js 26, pnpm 10, TypeScript strict, Vite et Three.js installés. |
| Tests unitaires | En place | Vitest configuré ; catalogue animal et primitives Core testés. |
| Catalogue animal | Extrait | 14 espèces réparties dans quatre fichiers de biome, avec types et tests. |
| Géométrie Core | Extraite | Distance horizontale XZ dans `src/core/math/horizontal-distance.ts`. |
| Locomotion horizontale | Extraite, non intégrée | Calcul pur du déplacement hors dash dans `src/core/movement/calculate-movement.ts`, avec décision de course réutilisable pendant un dash. |
| Endurance continue | Extraite, non intégrée | Variation d'endurance selon course, déplacement ou immobilité dans `src/core/movement/calculate-stamina.ts`, avec tests de caractérisation. Le coût de dash raté reste séparé. |
| Initialisation des actions | Extraite, non intégrée | Conditions communes, coût, cooldown et paramètres du dash prédateur / de l'esquive proie dans `src/core/movement/initialize-action.ts`. Le hasard et l'audio restent à l'appelant. |
| Application d'une action | Extraite, non intégrée | `src/core/movement/apply-action-to-state.ts` applique endurance, cooldown, durée et vélocités à un nouvel état, en préservant les autres propriétés. |
| Progression du dash | Extraite, non intégrée | Mise à jour de la position, de la durée et détection de fin dans `src/core/movement/advance-dash.ts`. Le résultat indique explicitement si la pénalité de fin de dash prédateur est requise. |
| Pénalité de fin de dash | Extraite, non intégrée | `src/core/movement/apply-dash-end-penalty.ts` applique faim +14 et endurance -18 (plancher zéro). Elle est maintenant ordonnée avant la variation continue d'endurance dans l'orchestrateur. |
| Vol hors dash | Extrait, non intégré | Retour de l'altitude vers 14 à 6 unités/seconde maximum dans `src/core/movement/calculate-flight-altitude.ts`. L'orchestration choisit cette règle uniquement hors dash. |
| Camouflage Core | Extrait | Règle historique isolée dans `src/core/perception/is-hidden.ts`, avec seuils stricts et tests de limites. |
| Perception Core | Extraite | Trois canaux historiques isolés dans `src/core/perception/can-detect.ts` : vue, mouvement et vent. |
| Cooldown du cri | Préservé dans l'orchestration | `cryCooldownSeconds` est décrémenté à chaque frame, comme le champ historique `cc` dans `move()`. |
| Orchestration du déplacement | Extraite, non intégrée | `src/core/movement/advance-animal-movement.ts` coordonne timers, locomotion ou dash, altitude, limites, pénalité et endurance continue pour un animal par frame. |
| Décision de comportement | Extraite, non intégrée | `src/core/ai/decide-animal-behavior.ts` calcule mémoire de cible, direction de poursuite/fuite et occasions d'action sans hasard ni exécution. |
| Orchestration d'une frame IA | Extraite, non intégrée | `src/core/ai/advance-animal-ai-frame.ts` consomme les occasions d'action avec une source aléatoire injectée, préserve l'ordre des tirages et délègue à `advanceAnimalFrame()`. |
| Effets gameplay du cri | Extraits, non intégrés | `src/core/game/apply-cry.ts` applique le cooldown, le signal de flair, la mémoire adverse et le gel conditionnel de la lionne. Audio et message restent côté Client. |
| Timers de partie | Extraits, non intégrés | `src/core/game/advance-match-timers.ts` fait progresser le temps restant, la faim du prédateur et la durée du flair en conservant leurs bornes historiques. |
| Orchestration de frame complète | Extraite, non intégrée | `src/core/game/advance-match-frame.ts` coordonne commandes du joueur, déplacement, IA, timers et victoire dans l'ordre historique. |
| État initial de partie | Extrait, non intégré | `src/core/game/create-match-state.ts` construit l'état logique initial, avec temps 90 s, faim 15 et flair 0 ; positions, refuge, vent et zones sont fournis par l'appelant. |
| Cycle de vie d'une frame | Extrait, non intégré | `src/core/game/advance-match-state.ts` avance un état de partie via `advanceMatchFrame()` et bloque toute progression après enregistrement d'une victoire ; les détails d'événements de frame restent disponibles au Client. |
| Cycle de vie Application | Extrait, non intégré | `src/application/match-lifecycle.ts` sépare les phases `playing`, `paused`, `finished` et `menu` ; la pause conserve le même état Core, l'avancement est réservé à `playing` et une victoire Core déclenche `finished`. Le Client gère la temporisation de l'écran de résultat. |
| Résolution de victoire | Extraite, non intégrée | `src/core/game/evaluate-victory.ts` applique les quatre conditions et leur priorité historique, sans avancer le temps ni la faim et sans gérer la présentation. |
| Orchestration action + déplacement | Extraite, non intégrée | `src/core/movement/advance-animal-frame.ts` initialise et applique une action acceptée avant de faire avancer le mouvement dans la même frame. Les décisions IA restent hors périmètre. |
| Extraction du gameplay | En cours | Distance, camouflage, détection, calcul de locomotion horizontale, variation continue d'endurance, retour d'altitude, initialisation des actions, application à l'état animal, progression du dash, pénalité de fin de dash, orchestration du déplacement, décision de comportement, orchestration d'une frame IA, évaluation des conditions de victoire, effets gameplay du cri, progression des timers, état initial, avancement d'état et orchestration d'une frame complète sont isolés ; le branchement au prototype reste à faire. La fonction de locomotion n'est pas encore branchée au prototype. |
| Tests navigateur | Validés localement : 6/6 | Le 25 décembre 2026, les six scénarios Playwright passent : chargement/WebGL sans erreur navigateur, pause/reprise par bouton, pause/reprise par Échap, déplacement clavier, joystick tactile et fin/retour menu/redémarrage. Les sélecteurs reposent sur `data-test` et les scénarios WebGL sont sérialisés (`workers: 1`). Le tactile reste à vérifier sur un appareil réel. |
| Qualité automatisée | Partiellement à faire | TypeScript strict, Vitest, Playwright et build sont exécutés localement. ESLint, Prettier et GitHub Actions restent à évaluer/configurer ; ne pas ajouter d'outils sans scripts et contrôles réellement utilisés. |
| Multijoueur | Futur | Aucun serveur autoritaire, matchmaking ou protocole réseau existant établi. |


| Contrat des entrées Application | Extrait, testé, non branché | `src/application/match-input.ts` sépare déplacement maintenu et commandes ponctuelles ; le premier tick reçoit les commandes ponctuelles, les suivants ne reçoivent que le déplacement. Le Client devra conserver les commandes en attente lorsqu'aucun tick n'est exécuté. |
| Orchestration de ticks fixes Application | Extraite, validée localement | `src/application/advance-match-fixed-steps.ts` exécute les ticks fournis par l'horloge, répète les entrées maintenues, consomme les commandes ponctuelles au premier tick, conserve les résultats de chaque frame et s'arrête à la victoire. |

## 3. Contenu réellement audité

Le prototype concentre dans index.html :
- rendu Three.js ;
- modèles animaux et environnements ;
- contrôles clavier et tactiles ;
- déplacement et états animaux ;
- perception, camouflage et vent ;
- IA de poursuite et fuite ;
- attaques, esquives, cris et gel de la lionne ;
- chronomètre, faim, refuge et victoire ;
- audio, HUD, menus, options et préférences.

Le détail des comportements et réserves est dans les documents audit/.

## 4. Vision produit ≠ implémentation

Le README racine présente des matchs en ligne asymétriques, odorat, ouïe, alertes entre proies, salons privés, matchmaking, progression et capacités spécifiques par espèce.

Ces éléments sont la vision produit. L'audit statique ne confirme pas leur implémentation complète. L'odorat, l'ouïe, le matchmaking, la progression, les salons privés et plusieurs capacités annoncées ne sont pas démontrés dans le code examiné.

## 5. Pilote navigateur validé sur environnement local

L'état initial et l'avancement d'un `MatchState` sont définis par `createMatchState()` et `advanceMatchState()`. Les transitions de cycle de vie Application, l'horloge fixe, le contrat des entrées et l'orchestration multi-ticks sont testés. Le pilote isolé `pilot.html` branche le clavier, la souris, le tactile, le cycle de vie, la simulation fixe et un rendu Three.js minimal. Le pilote clavier et cinq scénarios Playwright avaient été confirmés localement avant l'ajout tactile. Au premier relevé après cet ajout, le scénario tactile passe, mais le test clavier lit parfois le HUD avant que sa distance soit rendue. Trois tests unitaires tactiles échouent uniquement parce que l'adaptateur renvoie `-0` au lieu de `0` ; l'adaptateur normalise maintenant ces axes. Ces deux corrections attendent une nouvelle validation locale.

## 6. Environnement et validation locale

Les commandes locales doivent être exécutées après récupération du dernier commit :
- `pnpm exec tsc --noEmit` — validé le 25 décembre 2026, aucune erreur.
- `pnpm test` — validé : 29 fichiers, 218 tests réussis.
- `pnpm test:e2e` — validé : 6 scénarios réussis.
- `pnpm build` — validé : build réussi ; chunks `pilot` 26,96 kB (gzip 8,66 kB) et `three` 543,27 kB (gzip 134,00 kB).

Ces résultats proviennent du terminal local du développeur. Ils devront être renouvelés après toute modification ultérieure.

### Séparation du bundle Three.js

Le build multi-page sépare désormais les modules de `three` du code applicatif du pilote avec le mécanisme `codeSplitting` natif de Rolldown (Vite 8). Ce changement ne retire aucune fonctionnalité et n'ajoute aucune dépendance. Il vise à isoler la bibliothèque tierce pour mieux mesurer sa part, limiter l'invalidation du cache lorsque seul le Client change et vérifier si chaque chunk respecte le seuil d'avertissement. Il ne garantit pas une réduction du volume total téléchargé : les deux parties sont toujours nécessaires au démarrage du pilote. Le résultat doit être mesuré avec `pnpm build` et les six tests Playwright doivent rester verts.

## 7. Contraintes d'intégration de la boucle fixe

L'audit de la boucle historique est documenté dans `docs/architecture/target-architecture.md`. Le pilote utilise `match-input.ts` et `advance-match-fixed-steps.ts` : les commandes maintenues s'appliquent à chaque tick, les ponctuelles une seule fois même si une image rendue déclenche plusieurs ticks. Le temps passé en pause ou onglet masqué n'est pas rattrapé à la reprise. L'interpolation reste à étudier côté Client ; le Core demeure indépendant de l'horloge.


### Ajustement de validation

Le scénario qui vérifie l'arrêt des ticks après victoire a été corrigé : la position initiale des animaux rend maintenant la capture déterministe malgré le déplacement IA effectué pendant le tick. Aucun comportement du jeu n'a été changé. La validation locale complète du correctif a été confirmée par le développeur avant le début du pilote Client.


### Adaptateur de frame Client

- État : intégré au pilote isolé ; tests unitaires et validation navigateur locale confirmés.
- Fichier : `src/client/advance-client-match-frame.ts`.
- Responsabilité : relier l'horloge fixe et l'orchestration multi-ticks au cycle de vie Application. Il ignore le temps en menu/pause/fin, conserve le reliquat et promeut la victoire en phase `finished`.
- Limite : aucune dépendance au DOM ou à Three.js ; le pilote navigateur reste un adaptateur séparé.


| Collecte clavier Client | Branchée et validée localement | `src/client/keyboard-match-input.ts` traduit W/A/S/D, Z/Q/S/D et les flèches en commandes maintenues, et conserve les commandes ponctuelles jusqu'à confirmation de consommation. `src/client/pilot.ts` relaie les événements DOM et traite séparément le changement de caméra. |
| Collecte tactile Client | Implémentée et validée en émulation navigateur | `src/client/touch-match-input.ts` convertit un joystick analogique en axes X/Z, normalise les zéros signés, gère sprint et commandes ponctuelles sans dépendance DOM. Le pilote ajoute les boutons tactiles et le glissement caméra ; onze tests unitaires et un scénario Playwright couvrent l'adaptateur et son branchement. |


| Pilote navigateur isolé | Implémenté et validé localement ; essai sur appareil réel restant | `pilot.html` et `src/client/pilot.ts` relient les entrées clavier/souris/tactiles, le pas fixe, le cycle de vie Application et un rendu Three.js minimal. Le tactile doit être validé sur appareil émulé et appareil réel avant toute migration de `index.html`. |

| Typage Three.js du Client | Corrigé et validé localement | `@types/three` est une dépendance de développement alignée sur Three.js `0.188.0`. Elle fournit les déclarations TypeScript manquantes sans ajouter de code au bundle navigateur. Le lockfile pnpm doit être régénéré avec `pnpm install`. |


### Tests navigateur Playwright

- Dépendance de développement : `@playwright/test` (pas de code ajouté au bundle du jeu).
- Configuration : `playwright.config.ts`, serveur Vite lancé automatiquement sur `127.0.0.1:4173`.
- Scénarios : `tests/browser/pilot.e2e.ts` (chargement, pause/reprise, Échap, fin/retour menu/redémarrage).
- Exécution locale : Chrome stable doit être installé ; lancer `pnpm test:e2e`. Playwright utilise Chrome localement pour éviter un téléchargement séparé du navigateur. En CI, installer Chromium avec `pnpm exec playwright install --with-deps chromium` avant l'exécution.
- Les fichiers `.e2e.ts` ne correspondent pas au motif de découverte Vitest ; les tests unitaires restent exécutés séparément avec `pnpm test`.
- Validation locale confirmée le 25 décembre 2026 : `pnpm exec tsc --noEmit` sans erreur ; `pnpm test` avec 29 fichiers et 218 tests réussis ; `pnpm test:e2e` avec 6 scénarios réussis ; `pnpm build` réussi. Les scénarios E2E utilisent des sélecteurs `data-test`. Le build produit `pilot` à 26,96 kB (8,66 kB gzip) et `three` à 543,27 kB (134,00 kB gzip). L'avertissement Vite sur le chunk Three.js supérieur à 500 kB reste visible ; il est documenté et n'est pas masqué. Le tactile a été validé en émulation navigateur, pas encore sur appareil réel.
