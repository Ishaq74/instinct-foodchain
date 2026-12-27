# Roadmap, tests et validation — Instinct FoodChain

## 1. Objectif

Faire évoluer le prototype vers une application TypeScript structurée sans modifier silencieusement le gameplay. La migration doit préserver règles, seuils, priorités, espèces, contrôles, transitions, rendu et sons autant que possible.

Le dépôt a dépassé les premières phases de socle et d'extraction du Core. Cette roadmap décrit désormais les travaux restants ; elle ne doit pas faire croire que les étapes déjà présentes sont encore à créer.

## 2. État des phases

| Phase | État | Référence |
|---|---|---|
| Stack TypeScript / Vite / Three.js / pnpm | Réalisé | package.json, pnpm-lock.yaml, tsconfig.json |
| Tests unitaires et navigateur | Réalisé | Vitest, Playwright |
| Core et données gameplay | Réalisé pour le périmètre actuel | src/core/ |
| Cycle Application et horloge fixe | Réalisé | src/application/ |
| Adaptateur Client et quatre biomes | Réalisé pour l'application actuelle | src/client/ |
| CI et typecheck automatisé | Réalisé sur `main` | .github/workflows/ci.yml, script typecheck |
| Découpage de l'orchestrateur Client | À poursuivre | src/client/application.ts |
| Parité visuelle et fonctionnelle complète | À valider | `index.html` vs `prototype.html` |
| Profilage et optimisations additionnelles | À mesurer | CPU, GPU, mémoire et transitions |
| Bascule de l'entrée principale | Réalisée | `index.html` = application migrée ; `prototype.html` = prototype historique |
| Multijoueur | Reporté | serveur autoritaire à concevoir séparément |

## 3. Architecture à préserver

- **Core** : règles, état, perception, déplacement, IA et victoire ; aucune dépendance au navigateur ou à Three.js.
- **Application** : cycle de vie et progression à pas fixe.
- **Client** : DOM, contrôles, caméra, rendu, modèles, biomes, audio et effets.
- **Prototype historique** : conservé dans `prototype.html` comme référence de comparaison.

Les quatre dossiers `src/client/biomes/` sont déjà organisés par environnement. Ne pas les déplacer sans défaut architectural ou fonctionnel concret.

## 4. Découpage du module application.ts

Le fichier `src/client/application.ts` concentre encore initialisation Three.js, création des scènes, préférences, localisation, sélection du menu, prévisualisation des modèles, HUD, transitions, caméra, entrées, boucle de rendu et diagnostics.

Procédure obligatoire pour chaque extraction :

1. relever les variables et fonctions lues ou modifiées ;
2. identifier le propriétaire de l'état et les effets de bord ;
3. choisir une seule responsabilité cohérente ;
4. définir une interface explicite avec l'application ;
5. écrire ou adapter les tests de caractérisation ;
6. déplacer le code sans modifier son comportement ;
7. exécuter typecheck, tests ciblés, suite Vitest, build et E2E pertinent ;
8. documenter le gain architectural et les compromis.

Ne pas créer une série de fichiers simplement pour réduire le nombre de lignes. Ne pas extraire un module qui ne ferait que déplacer les mêmes dépendances globales.

## 5. Parité fonctionnelle et visuelle

Valider les éléments suivants sur les quatre biomes et les espèces jouables :

- visibilité des deux animaux sélectionnés dans le menu ;
- proportions, silhouettes, détails et animations des modèles ;
- caméra, cadrage, introduction Clash et transitions ;
- végétation, lumière, refuge et zones de camouflage ;
- HUD, menus, pause, résultat et localisation ;
- effets de flair, particules, vignette et audio ;
- contrôles clavier et tactile.

Le menu doit afficher uniquement les deux espèces sélectionnées. Pas d'ajout d'espèces décoratives ni de halos dans le cadre de ce chantier.

La validation tactile sur appareil réel et l'écoute audio sur matériel réel restent distinctes des tests navigateur automatisés.

## 6. Performance : mesurer avant d'optimiser

Mesurer séparément :
- durée de construction de chaque biome ;
- coût des transitions menu / partie / retour menu ;
- nombre de meshes, appels de rendu, triangles et ressources ;
- mémoire CPU et GPU lorsque mesurable ;
- temps de frame et stabilité sur matériel cible.

La réutilisation des deux modèles animaux entre menu et partie est déjà implémentée. La scène biome complète n'est pas mise en cache : refuge, zones de camouflage et certains éléments de végétation dépendent du scénario. Séparer décor statique et éléments de scénario avant de proposer un cache, puis comparer les mesures avant/après.

Aucune optimisation ne doit supprimer de couverture de test ni modifier le gameplay sans demande.

Le découpage du nouvel `index.html` est différé jusqu'à la validation complète de la migration et des parcours de régression.

## 7. Qualité automatisée

Commandes locales de référence :

```bash
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e
```

La CI du dépôt exécute typecheck, tests Vitest et build. La suite Playwright complète dure historiquement environ onze minutes ; elle reste exécutée localement ou dans un job dédié après choix explicite de la politique CI. La configuration Playwright séquentielle (`workers: 1`, `fullyParallel: false`) doit rester inchangée.

Aucun outil de lint ou formatage supplémentaire ne doit être ajouté sans besoin démontré et configuration réellement utilisée.

## 8. Politique de régression

À chaque extraction : tests ciblés, suite Vitest, typecheck, build et parcours Playwright concerné. Comparer les résultats au comportement historique. Documenter les tests réellement exécutés ; ne jamais déduire qu'ils sont passants du seul fait que le code a été modifié.

## 9. Multijoueur

Le serveur autoritaire, matchmaking, synchronisation, sessions et persistance sont des chantiers futurs. Colyseus pourra être évalué à ce moment-là. Aucun package réseau n'est requis pour l'application locale actuelle.
