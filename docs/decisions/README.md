# Registre des décisions — Instinct FoodChain

Ce registre distingue les choix acceptés, les orientations de conception, les propositions et les sujets volontairement reportés.

## Statuts

- **VALIDÉ** : choix explicitement accepté ou confirmé.
- **ORIENTATION** : principe architectural déjà appliqué, susceptible d'être précisé.
- **PROPOSÉ** : recommandation non encore acceptée.
- **À DÉCIDER** : plusieurs possibilités restent ouvertes.
- **REPORTÉ** : sujet volontairement repoussé, avec condition de réouverture.
- **NON RETENU ACTUELLEMENT** : aucune justification actuelle pour l'introduire.

## Registre

| ID | Sujet | Statut | Décision / orientation | Motif |
|---|---|---|---|---|
| D-001 | Langage principal | VALIDÉ | TypeScript | Typage strict et partage futur du gameplay. |
| D-002 | Moteur 3D | VALIDÉ | Three.js | Conserver l'investissement existant. |
| D-003 | Outil de build | VALIDÉ | Vite | Build et serveur local sans framework UI imposé. |
| D-004 | Runtime | VALIDÉ dans le stack | Node.js 26 LTS | Environnement de développement et futur serveur ; version locale à vérifier. |
| D-005 | Gestionnaire de paquets | VALIDÉ | pnpm | Gestionnaire retenu et déjà configuré dans package.json. |
| D-006 | Tests unitaires | VALIDÉ | Vitest | Tester les règles sans rendu 3D. |
| D-007 | Tests navigateur | VALIDÉ | Playwright | Parcours dans un vrai navigateur. |
| D-008 | Frontière du Core | ORIENTATION APPLIQUÉE | Core indépendant du DOM et de Three.js | Testabilité et réutilisation future. |
| D-009 | Renderer initial | VALIDÉ dans le stack | WebGLRenderer | Première version structurée. |
| D-010 | WebGPU | REPORTÉ | Réévaluer plus tard | Aucun besoin immédiat démontré. |
| D-011 | React / Vue | NON RETENU ACTUELLEMENT | Garder DOM simple | Aucun besoin démontré. |
| D-012 | Rust / WASM | REPORTÉ | Seulement si le profilage CPU le justifie | Éviter la complexité sans gain mesuré. |
| D-013 | ECS complet | REPORTÉ | Systèmes simples au départ | Pas de besoin démontré. |
| D-014 | Redis / Kubernetes | NON RETENU | Ne pas installer | Infrastructure prématurée. |
| D-015 | Serveur / Colyseus | REPORTÉ | Évaluer en phase réseau | Pas de réseau dans la version locale. |
| D-016 | Simulation à pas fixe | VALIDÉ ET IMPLÉMENTÉ | Application orchestre des ticks fixes, indépendants du rendu | Déterminisme et stabilité de simulation. |
| D-017 | Hasard | VALIDÉ ET IMPLÉMENTÉ | Source injectable dans le Core ; hasard visuel séparé | Reproductibilité des tests et séparation des responsabilités. |
| D-018 | Pause et fin | VALIDÉ ET IMPLÉMENTÉ | États explicites menu / playing / paused / finished | Ne pas surcharger un booléen historique. |
| D-019 | Capacités génériques | REPORTÉ | Pas de framework avant besoin réel | Éviter l'abstraction prématurée. |
| D-020 | Structure du dépôt | VALIDÉ | Un seul projet, pas de monorepo | Simplicité adaptée à la phase actuelle. |

## Détails des décisions technologiques

### D-001 — TypeScript

Le gameplay est vérifié par le compilateur en mode strict. Ne pas utiliser `any` comme échappatoire.

### D-002 — Three.js

Le prototype repose sur Three.js. Le conserver réduit la réécriture ; toute mise à niveau doit rester isolée et testée.

### D-003 — Vite

Vite fournit le serveur de développement et le build de production, sans dicter l'architecture du gameplay.

### D-004 — Node.js 26 LTS

Le stack de référence désigne Node.js 26 LTS. Vérifier `node --version` dans le terminal qui exécute pnpm avant de conclure sur la version réellement utilisée.

### D-005 — pnpm

pnpm est le gestionnaire configuré dans `package.json`, avec version déclarée `pnpm@10.28.0` et lockfile suivi.

### D-006 / D-007 — Vitest et Playwright

Vitest couvre les règles et modules TypeScript ; Playwright couvre les parcours navigateur. La suite E2E reste séquentielle pour préserver la stabilité.

### D-008 — Core indépendant

Le Core ne connaît pas les objets Three.js, le DOM, l'audio, le stockage navigateur ou les événements physiques. Il reçoit des données et commandes et retourne l'état de simulation.

### D-016 — Pas fixe (VALIDÉ)

L'horloge fixe est implémentée dans `src/application/fixed-step-clock.ts` et utilisée par `advance-match-fixed-steps.ts`. Le Client ne doit pas faire dépendre la simulation du nombre d'images affichées.

### D-017 — Hasard injectable (VALIDÉ)

Le Core reçoit une source aléatoire injectable. Le hasard de présentation des biomes reste côté Client et est séparé du hasard gameplay.

### D-018 — Cycle de vie explicite (VALIDÉ)

Le cycle de vie Application représente les états menu, playing, paused et finished. La pause et la fin ne sont pas deux interprétations d'un même booléen.

## Ajouter une décision

Créer un ADR seulement lorsqu'une décision nouvelle mérite un historique durable. Documenter contexte, décision, statut, alternatives, conséquences, date et liens vers les tests ou changements qui la rendent effective.
