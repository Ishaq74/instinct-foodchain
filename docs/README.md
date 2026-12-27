# Instinct FoodChain — documentation de référence

Cette documentation décrit l'état réel du dépôt et conserve l'historique de la migration. Les audits du prototype ne décrivent pas automatiquement le comportement du pilote actuel.

## Ordre de lecture

1. [État actuel du projet](project-status.md) — référence courante.
2. [Carte du pilote Client](audit/05-client-pilot-map.md) — responsabilités et plan de découpage.
3. [Architecture](architecture/target-architecture.md) — architecture effectivement en place et cible future.
4. [Registre des décisions](decisions/README.md) — choix validés, proposés et reportés.
5. [Audit du prototype : inventaire](audit/01-prototype-inventory.md) — historique.
6. [Audit du prototype : règles de gameplay](audit/02-gameplay-rules.md) — comportement historique à préserver.
7. [Audit du prototype : runtime et dépendances](audit/03-runtime-and-dependencies.md) — analyse historique, complétée par l'état actuel.
8. [Parité fonctionnelle](audit/04-function-parity.md) — comparaison prototype / pilote.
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
- Branche d'audit : `audit-and-client-cleanup`, créée depuis `main` au commit `73474028b8fe7868fa75e6e2628ac5770e9525b4`.
- Entrée prototype : `index.html`.
- Entrée pilote : `pilot.html`.
- Architecture : `src/core/`, `src/application/`, `src/client/`.
- Audit statique ; les modifications de cette branche doivent encore être validées localement. Aucun résultat de test ne sera revendiqué sans exécution.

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
10. Ne pas supprimer le prototype avant validation de son remplacement.

## Mise à jour obligatoire

Après chaque étape : mettre à jour l'état du projet, corriger les audits contredits par le code, enregistrer les décisions structurantes, documenter les tests réellement exécutés et préciser le commit examiné.
