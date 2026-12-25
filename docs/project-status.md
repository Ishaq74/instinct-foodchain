# État du projet — Instinct FoodChain

Dernière mise à jour : 25 décembre 2026.

## 1. Référence

- Dépôt : Ishaq74/instinct-foodchain
- Fichier du prototype : index.html
- SHA du blob relu sur la branche par défaut : 08bebf2faf2556c2c24867fced77dbd74273d8ff
- Taille rapportée et retrouvée lors de l'audit : 73 239 caractères.
- Organisation rapportée : 668 lignes, trois blocs JavaScript classiques.
- package.json : absent lors de la vérification du dépôt.
- docs/README.md : absent avant cette création.

Le dépôt est encore au stade du prototype HTML/JavaScript. Le choix futur d'un socle TypeScript/Vite ne signifie pas que ce socle est déjà présent.

## 2. État de progression

| Domaine | État | Détail |
|---|---|---|
| Vision produit | Documentée | README racine décrit l'ambition et les fonctionnalités visées. |
| Environnement local | Rapporté terminé | Git, NVM, Node, npm et pnpm ont été contrôlés dans la conversation. |
| Version Node active | À revérifier | Après nvm use 26.15.1, node --version a affiché v22.22.0. |
| Gestionnaire de paquets | Choix rapporté | pnpm 10.28.0 retenu. |
| Architecture cible | Documentée comme proposition structurée | TypeScript, Three.js, Vite, Core indépendant, Vitest et Playwright. |
| Audit statique | Avancé | Inventaire, règles, cycle de partie, configuration, difficulté, pause et hasard examinés. |
| Vérification dynamique | Non réalisée / non consignée | Aucun résultat de test navigateur ou automatisé établi. |
| Socle TypeScript / Vite | Non commencé | Aucun package.json ni socle Vite observé au contrôle. |
| Extraction du Game Core | Non commencée | Aucun module Core extrait. |
| Tests automatisés | Non commencés | Cas de test spécifiés, pas encore implémentés. |
| Multijoueur | Futur | Aucun serveur autoritaire, matchmaking ou protocole réseau existant établi. |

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

## 5. Prochaine étape recommandée

Ne pas créer toute l'arborescence cible immédiatement. Sécuriser la référence du prototype, vérifier l'environnement local, puis mettre en place le socle technique minimal après validation des décisions ouvertes.

Migrer ensuite par petites unités verticales : une règle comprise, isolée, testée, comparée au comportement historique, puis intégrée au Client.

## 6. Reprise dans une nouvelle session

1. Lire ce fichier et docs/README.md.
2. Vérifier le SHA actuel de index.html avant de s'appuyer sur les détails d'audit.
3. Lire architecture, décisions et plan de migration.
4. Demander quels changements ont été faits depuis le dernier commit documenté.
5. Ne pas supposer qu'une étape est terminée si le dépôt et les tests ne le prouvent pas.


## 7. Environnement local rapporté dans la session

Ces versions viennent des sorties de terminal communiquées pendant la préparation. Elles ne sont pas vérifiées par le dépôt GitHub et doivent être confirmées sur la machine avant d'installer le socle.

| Outil | Version rapportée | État / remarque |
|---|---:|---|
| Git | 2.43.0 | Contrôlé dans le terminal. |
| NVM for Windows | 1.1.11 | Contrôlé dans le terminal. |
| Node.js installé via NVM | 26.15.1 | NVM a indiqué « Now using node v26.15.1 (64-bit) ». |
| Node.js réellement résolu ensuite | 22.22.0 | node --version a affiché v22.22.0 immédiatement après le changement ; incohérence non résolue. |
| npm | 11.6.4 | Version rapportée. |
| pnpm | 10.28.0 | Version rapportée et gestionnaire retenu. |

Avant de poursuivre, résoudre l'incohérence NVM/Node avec des vérifications de chemin et de version dans le même terminal. Ne pas supposer que Node 26 est effectivement celui utilisé par les commandes npm/pnpm.

## 8. Stack technique de référence

Le fichier stack.txt fourni au projet indique :
- TypeScript comme langage principal ;
- Three.js comme moteur 3D ;
- Vite comme outil de build et serveur local ;
- Node.js 26 LTS ;
- pnpm ;
- Vitest pour les tests unitaires ;
- Playwright pour les tests navigateur ;
- WebGLRenderer pour la première version structurée ;
- WebGPU reporté ;
- ESLint, Prettier et GitHub Actions dans la phase qualité.

Le prototype utilise actuellement Three.js r128 chargé via CDN. La migration vers une version stable actuelle installée avec pnpm devra être traitée comme un changement à valider, notamment à cause des shaders personnalisés utilisant onBeforeCompile.
