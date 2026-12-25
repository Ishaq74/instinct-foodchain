# Registre des décisions — Instinct FoodChain

Ce registre évite que les choix importants soient perdus ou réinterprétés. Chaque décision précise son statut et sa raison.

## Statuts

- **VALIDÉ** : choix explicitement indiqué comme validé dans les éléments de référence du projet.
- **PROPOSÉ** : recommandation à accepter ou refuser explicitement.
- **À DÉCIDER** : plusieurs possibilités restent ouvertes.
- **REPORTÉ** : sujet volontairement repoussé, avec condition de réouverture.

Ne jamais transformer une proposition en choix validé sans accord explicite.

## Registre

| ID | Sujet | Statut | Décision / orientation | Motif |
|---|---|---|---|---|
| D-001 | Langage principal | VALIDÉ | TypeScript | Typage strict et partage du gameplay client/serveur futur. |
| D-002 | Moteur 3D | VALIDÉ | Three.js | Conserver l'investissement du prototype. |
| D-003 | Outil de build | VALIDÉ | Vite | Build et serveur local sans framework UI imposé. |
| D-004 | Runtime | VALIDÉ dans le stack | Node.js 26 LTS | Environnement et futur serveur ; version active à revérifier. |
| D-005 | Gestionnaire de paquets | VALIDÉ | pnpm | Gestionnaire retenu par le projet. |
| D-006 | Tests unitaires | VALIDÉ | Vitest | Tester gameplay sans rendu 3D. |
| D-007 | Tests navigateur | VALIDÉ | Playwright | Valider dans un vrai navigateur. |
| D-008 | Frontière du Core | ORIENTATION | Core indépendant du DOM et de Three.js | Testabilité et réutilisation future serveur. |
| D-009 | Renderer initial | VALIDÉ dans le stack | WebGLRenderer | Première version structurée. |
| D-010 | WebGPU | REPORTÉ | Réévaluer plus tard | Ne pas courir après une technologie non nécessaire maintenant. |
| D-011 | React / Vue | NON RETENU ACTUELLEMENT | Garder DOM simple | Aucun besoin démontré. |
| D-012 | Rust / WASM | REPORTÉ | Seulement si profilage CPU le justifie | Éviter complexité sans gain mesuré. |
| D-013 | ECS complet | REPORTÉ | Systèmes simples au départ | Pas de besoin démontré. |
| D-014 | Redis / Kubernetes | NON RETENU | Ne pas installer | Infrastructure prématurée. |
| D-015 | Serveur / Colyseus | REPORTÉ | Évaluer en phase réseau | Pas de réseau dans première extraction. |
| D-016 | Simulation à pas fixe | PROPOSÉ | Application pilote un tick fixe, cible 60 Hz | Découpler simulation et rendu ; mesurer impact. |
| D-017 | Hasard | PROPOSÉ | Source aléatoire injectable dans Core | Tests reproductibles ; séparer hasard gameplay et décoratif. |
| D-018 | Pause et fin | PROPOSÉ | running / paused / finished | Ne plus surcharger G.over. |
| D-019 | Capacités génériques | REPORTÉ | Pas de framework avant extraction fidèle | Les capacités annoncées ne sont pas toutes présentes. |
| D-020 | Structure du dépôt | VALIDÉ dans le stack | Un seul projet, pas de monorepo | Simplicité adaptée à la phase actuelle. |

## Détails des décisions technologiques

### D-001 — TypeScript (VALIDÉ)

Le gameplay doit pouvoir être vérifié par le compilateur. Le mode strict est attendu. Ne pas utiliser any comme échappatoire.

### D-002 — Three.js (VALIDÉ)

Le prototype est déjà construit autour de Three.js. Le conserver réduit la réécriture. La version devra être migrée et testée séparément ; le prototype utilise actuellement r128 via CDN.

### D-003 — Vite (VALIDÉ)

Vite fournit le serveur de développement et le build de production. Il ne remplace pas l'architecture du gameplay.

### D-004 — Node.js 26 LTS (VALIDÉ dans le stack)

La version Node rapportée comme installée est 26.15.1, mais node --version a affiché v22.22.0 après nvm use 26.15.1. La version réellement utilisée doit être confirmée dans un terminal propre avant installation des dépendances.

### D-005 — pnpm (VALIDÉ)

pnpm est le gestionnaire choisi. package.json n'était pas présent lors du contrôle du dépôt : il reste à initialiser proprement.

### D-006 / D-007 — Vitest et Playwright (VALIDÉS)

Vitest couvre les règles pures du Core ; Playwright couvre les parcours navigateur et intégrations Client. Ils ne se substituent pas l'un à l'autre.

### D-008 — Core indépendant (ORIENTATION)

Le Core ne connaît pas objets Three.js, DOM, audio, stockage navigateur ou événements physiques. Il reçoit des données et commandes simples, retourne état et éventuellement événements.

### D-016 — Pas fixe (PROPOSÉ)

La cible 60 Hz vient du stack fourni. Tester stabilité, ressenti et performances avant de considérer ce comportement validé.

### D-017 — Hasard injectable (PROPOSÉ)

Le Core ne doit pas appeler directement Math.random. Le hasard décoratif reste Client. Une interface minimale suffit tant qu'aucun besoin supplémentaire n'est démontré.

## Ajouter une décision

Créer ADR-NNN-titre.md avec :
- contexte et problème ;
- décision ;
- statut ;
- alternatives considérées ;
- conséquences positives et négatives ;
- date ;
- liens vers tests ou changements qui la rendent effective.

Une décision peut être remplacée, mais ne doit pas être effacée silencieusement : créer une nouvelle ADR qui la supplante.
