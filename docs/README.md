# Instinct FoodChain — documentation de référence

Cette documentation décrit l'état réel du dépôt et conserve l'historique de la migration. `index.html` est l'application principale migrée ; `prototype.html` est la référence historique conservée.

## Ordre de lecture

1. [État actuel du projet](project-status.md) — référence courante.
2. [Carte de l'application Client](audit/05-client-application-map.md) — responsabilités et plan de découpage.
3. [Architecture](architecture/target-architecture.md) — architecture effectivement en place et cible future.
4. [Registre des décisions](decisions/README.md) — choix validés, proposés et reportés.
5. [Audit du prototype : inventaire](audit/01-prototype-inventory.md) — historique.
6. [Audit du prototype : règles de gameplay](audit/02-gameplay-rules.md) — comportement historique à préserver.
7. [Audit du prototype : runtime et dépendances](audit/03-runtime-and-dependencies.md) — analyse historique, complétée par l'état actuel.
8. [Parité fonctionnelle](audit/04-function-parity.md) — comparaison prototype / application.
9. [Roadmap et validation](roadmap/migration-and-validation.md).

## Statut des informations

- **OBSERVÉ** : constat issu du code identifié.
- **RAPPORTÉ** : information provenant d'un document ou d'une validation communiquée, sans preuve autonome dans le code.
- **DÉDUIT** : conclusion technique tirée de plusieurs constats.
- **PROPOSÉ** : solution recommandée, non encore adoptée.
- **VALIDÉ** : choix explicitement accepté ou confirmé.
- **À VÉRIFIER** : nécessite une exécution, une comparaison visuelle ou une décision.

Une proposition ne devient pas une décision validée par répétition. Une fonctionnalité décrite dans la vision produit n'est pas réputée implémentée sans preuve dans le code.

## Référence de l'état courant

- Dépôt : `Ishaq74/instinct-foodchain`.
- Branche de travail : `main`.
- Entrée principale : `index.html` (application TypeScript/Vite).
- Prototype historique : `prototype.html`.
- Architecture : `src/core/`, `src/application/`, `src/client/`.
- Le basculement des entrées est commité sur `main`. Les suites de validation doivent être exécutées localement après ce changement ; aucun résultat n'est présumé.

Les SHA de fichiers des audits historiques identifient les versions lues à leur date de rédaction ; ils ne sont pas des références immuables de l'état courant.

## Règles de travail

1. Comprendre le comportement avant de modifier le code.
2. Préserver le comportement existant avant d'ajouter des fonctionnalités.
3. Le Core ne dépend ni du navigateur, ni du DOM, ni de Three.js, ni de l'audio.
4. Aucun fichier sans responsabilité justifiée.
5. Aucune dépendance sans utilité explicitée.
6. Pas de complexité décorative, de système générique prématuré ou de raccourci nuisible à la maintenabilité.
7. Tests et documentation font partie du développement.
8. Toute extraction doit avoir des tests ciblés et une validation de non-régression.
9. Distinguer faits, hypothèses, propositions et décisions.
10. Conserver `prototype.html` comme référence tant que les comparaisons de parité sont utiles.

## Mise à jour obligatoire

Après chaque étape : mettre à jour l'état du projet, corriger les audits contredits par le code, enregistrer les décisions structurantes, documenter les tests réellement exécutés et préciser le commit examiné.
