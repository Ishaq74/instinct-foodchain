# Instinct: Food Chain Arena

Instinct est un jeu 3D de survie animale asymétrique. Le dépôt contient aujourd'hui deux versions distinctes :

- **Prototype historique** : `prototype.html`, conservé pour comparer le comportement et le rendu historiques.
- **Application principale** : `index.html`, application TypeScript/Vite utilisant Three.js et l'architecture Core / Application / Client.

Le applicatione est jouable localement. Il ne faut toutefois pas confondre les fonctionnalités déjà présentes avec toutes les ambitions produit ci-dessous : le multijoueur, le matchmaking, la progression et les salons en ligne ne sont pas implémentés.

## Lancer le projet

Prérequis : Node.js 26 LTS (version de référence du stack) et pnpm 10.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Ouvrir ensuite [http://localhost:5173/](http://localhost:5173/). Le prototype historique reste accessible sur [http://localhost:5173/prototype.html](http://localhost:5173/prototype.html).

Vérifications disponibles :

```bash
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e
```

La suite Playwright complète est plus longue que les tests unitaires. Pour le détail des commandes et de la stratégie de validation, lire [la documentation](docs/README.md).

## Gameplay actuellement couvert par le applicatione

- Match local asymétrique : le joueur incarne une proie ou un prédateur et l'IA contrôle le rôle opposé.
- Sélection de biome et d'espèces compatibles.
- Quatre environnements : savane, prairie, forêt et désert.
- Quatorze espèces modélisées et sélectionnables selon le biome.
- Déplacements, endurance, faim, perception, camouflage, actions, IA et conditions de victoire dans le Core.
- Contrôles clavier et tactiles, caméra subjective / troisième personne, HUD, pause et résultat.
- Audio synthétique, options graphiques, localisation française, anglaise, espagnole et arabe.

La parité visuelle et fonctionnelle complète avec le prototype reste un travail de validation. Les animaux sélectionnés dans le menu doivent rester clairement visibles : c'est un critère d'immersion prioritaire. Les choix actuels ne prévoient ni espèces décoratives supplémentaires ni halos.

## Vision produit

Les orientations à long terme comprennent des matchs en ligne asymétriques, des salons privés, du matchmaking et une progression. Elles ne doivent pas être présentées comme des fonctions disponibles tant qu'elles ne sont pas développées et validées.

| Biome | Prédateurs disponibles dans le applicatione | Proies disponibles dans le applicatione |
|---|---|---|
| Savane | Lionne, guépard | Gazelle, zèbre |
| Prairie | Faucon, renard | Lapin |
| Forêt | Loup, lynx | Cerf, lièvre |
| Désert | Fennec, aigle royal | Gerboise |

Le catalogue Core peut contenir des définitions supplémentaires ou des espèces évoquées dans la vision produit ; leur présence dans le catalogue ne garantit pas qu'elles soient jouables dans le applicatione.

## Architecture et décisions

La structure réelle est organisée autour de :

- `src/core/` : règles et état du jeu, indépendants du navigateur et de Three.js ;
- `src/application/` : cycle de vie, commandes et horloge de simulation ;
- `src/client/` : rendu, modèles, biomes, contrôles, audio et interface.

Le point d'entrée Client `src/client/application.ts` reste un orchestrateur volumineux en cours de découpage raisonné. Les quatre dossiers `src/client/biomes/` sont déjà structurés par environnement et ne doivent pas être réorganisés sans défaut démontré.

La documentation technique de référence commence dans [docs/README.md](docs/README.md).
