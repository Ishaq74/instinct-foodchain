# État du projet — Instinct FoodChain

Dernière mise à jour : 27 décembre 2026.
Référence de départ de cet audit : commit `73474028b8fe7868fa75e6e2628ac5770e9525b4`.

## 1. Entrées et statut de migration

- `index.html` est l'entrée principale de l'application TypeScript/Vite migrée.
- `prototype.html` conserve le prototype historique, accessible pour les comparaisons fonctionnelles et visuelles.
- Le basculement est réalisé : l'application migrée est servie à la racine (`/`) et le prototype à `/prototype.html`.

## 2. Architecture réellement en place

- **Core — `src/core/`** : définitions d'espèces, état du match, règles de déplacement, endurance, actions, perception, camouflage, IA, timers et victoire. Pas de dépendance au DOM ou à Three.js.
- **Application — `src/application/`** : cycle de vie explicite du match, commandes et horloge à pas fixe.
- **Client — `src/client/`** : adaptateurs d'entrée, rendu Three.js, modèles animaux, biomes, caméra, audio, effets, localisation et interface.
- **Prototype historique** : reste autonome dans `prototype.html`.

Le flux du applicatione passe par `advanceClientMatchFrame()`, `advanceMatchFixedSteps()`, `advanceMatchState()` et `advanceMatchFrame()`. Les états de partie sont explicites : menu, playing, paused et finished. Le hasard de simulation est injectable ; le hasard visuel des biomes est séparé.

## 3. Fonctionnalités présentes dans le applicatione

| Domaine | État observé |
|---|---|
| Simulation | Core branché au applicatione : locomotion, actions, IA, timers, perception et victoire. |
| Horloge | Pas fixe indépendant du rendu. |
| Cycle de vie | Menu, partie, pause, fin et retour menu. |
| Contrôles | Clavier, joystick tactile, boutons tactiles et contrôle caméra tactile. |
| Sélection | Biome, rôle joueur, espèce joueur et espèce IA ; compatibilité par rôle/biome et persistance locale. |
| Espèces | 14 modèles Client : gazelle, zèbre, lionne, guépard, lapin, renard, faucon, loup, lynx, cerf, lièvre, fennec, aigle royal et gerboise. |
| Biomes | Savane, prairie, forêt et désert, avec scénarios, décors et présentations dédiés. |
| Présentation | HUD, caméra subjective/troisième personne, introduction de confrontation, flair, vignette de danger, statistiques de résultat et overlay développeur. |
| Audio | Audio synthétique via Web Audio API, volume réglable et persisté. |
| Options | Sensibilité, difficulté, ambiance savane, exposition, ombres, qualité de rendu, langue, raccourcis et mode développeur. |
| Localisation | Français, anglais, espagnol et arabe (RTL). |

La présence d'une définition dans le catalogue Core ne signifie pas automatiquement que l'espèce est sélectionnable dans le applicatione. La table de sélection est décrite dans le README.

## 4. Points de parité à vérifier

- Comparaison visuelle des modèles, proportions, animations, éclairage, végétation, caméra et interface avec le prototype.
- Visibilité des deux animaux sélectionnés dans le menu : priorité d'immersion. Les overlays du menu ont été rendus moins opaques dans `index.html`; validation visuelle réelle encore nécessaire.
- Contrôle tactile sur appareil physique, au-delà de l'émulation Playwright.
- Écoute audio sur appareils réels.
- Comparaison complète des parcours prototype / applicatione et des quatre biomes.

Le choix produit actuel est de ne montrer que les espèces sélectionnées dans le menu ; ne pas réintroduire d'autres espèces ou des halos sans demande explicite.

## 5. Cycle de vie et biomes

Les quatre environnements sont construits dans `src/client/biomes/`, avec un dossier par biome et des utilitaires communs. Les scènes sont reconstruites lors des transitions. Ce comportement est volontaire à ce stade : refuge, zones de camouflage et certains éléments de végétation dépendent du scénario courant. Un cache de scène complet serait incorrect tant que décor statique et contenu lié au scénario ne sont pas séparés.

La réutilisation des modèles animaux entre menu et match est déjà en place. Le test E2E correspondant vérifie la conservation des UUID à travers menu → match → menu → second match.

## 6. Dette structurelle et qualité

- `src/client/application.ts` reste le principal point de concentration Client : il orchestre renderer, scènes, préférences, localisation, menu, modèles, HUD, transitions, caméra, entrées et diagnostics. Une première extraction pure de sélection d'espèces est maintenant dans `src/client/biomes/get-match-species-options.ts`, avec couverture des quatre biomes et des deux rôles. La carte et l'ordre des extractions suivantes sont dans `docs/audit/05-client-application-map.md`.
- `src/client/biomes/` est déjà organisé ; aucune réorganisation globale n'est justifiée.
- La suite comprend des tests Vitest répartis entre `tests/core`, `tests/application` et `tests/client`, ainsi que `tests/browser/application.e2e.ts`.
- La configuration Playwright stable reste séquentielle (`fullyParallel: false`, `workers: 1`) et utilise le reporter `list`. Ne pas modifier ces paramètres dans une tâche de nettoyage.
- Le script Vitest par défaut conserve `--isolate=false`.
- `test-results/.last-run.json`, artefact Playwright obsolète suivi malgré l'exclusion du dossier dans `.gitignore`, a été retiré du suivi Git sur `main`.
- Le dépôt ne contenait pas de workflow GitHub Actions ni de script `typecheck`. Ils sont maintenant présents sur `main` : `pnpm typecheck` et un workflow CI pour typecheck, Vitest et build, sans nouvelle dépendance.
- Il n'existe pas de dossier `tests/integration/` : les tests d'intégration sont actuellement couverts par les suites Application/Client et les parcours navigateur. La documentation ne doit pas faire référence à un répertoire absent.

## 7. Validation connue

Le développeur a confirmé que la suite existante était verte sur `main` au commit de référence. Cela ne constitue pas une exécution des changements de cette branche. Les contrôles après les derniers changements sur `main` doivent être exécutés localement ; aucun résultat n'est présumé.

## 8. Prochain ordre de travail

1. Valider localement typecheck, Vitest, build et les parcours Playwright après le basculement des entrées.
2. Comparer les quatre biomes et les 14 espèces de `index.html` à `prototype.html`, en donnant priorité à la visibilité des animaux dans le menu et au Clash Intro.
3. Corriger les écarts de parité fonctionnelle ou visuelle démontrés par ces comparaisons.
4. Mesurer CPU/GPU, temps de construction des scènes, transitions et allocations avant toute optimisation.
5. Commencer le découpage du nouvel `index.html` seulement après validation complète de la migration et de ses régressions.
