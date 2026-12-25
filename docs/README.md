# Instinct FoodChain — documentation de référence

Ce dossier est la mémoire de travail durable du dépôt. Son objectif est qu'un développeur puisse reprendre le projet sans dépendre de l'historique d'une conversation.

## Ordre de lecture

1. [État du projet](project-status.md)
2. [Audit technique du prototype](audit/01-prototype-inventory.md)
3. [Audit fonctionnel du gameplay](audit/02-gameplay-rules.md)
4. [Cycle de vie et dépendances](audit/03-runtime-and-dependencies.md)
5. [Architecture cible](architecture/target-architecture.md)
6. [Registre des décisions](decisions/README.md)
7. [Plan de migration et de validation](roadmap/migration-and-validation.md)

## Statut des informations

- **OBSERVÉ** : constat issu de la lecture statique du code identifié dans l'audit.
- **RAPPORTÉ** : information provenant des documents de vision ou de stack du projet, sans preuve suffisante dans le code.
- **DÉDUIT** : conclusion technique tirée de plusieurs constats.
- **PROPOSÉ** : solution recommandée, pas nécessairement acceptée.
- **VALIDÉ** : choix explicitement indiqué comme validé dans les documents de référence.
- **À VÉRIFIER** : point nécessitant une nouvelle lecture, un test à l'exécution ou une décision.

Ne jamais transformer une proposition en décision validée par simple répétition. Ne jamais présenter une fonctionnalité du README comme implémentée sans la retrouver dans le code.

## Référence de l'audit

- Dépôt : Ishaq74/instinct-foodchain
- Fichier central audité : index.html
- SHA du blob examiné : 08bebf2faf2556c2c24867fced77dbd74273d8ff
- Taille observée : 73 239 caractères
- Organisation rapportée : 668 lignes, trois blocs JavaScript classiques
- Date de référence : 25 décembre 2026
- Nature : audit statique ; aucun test d'exécution n'est revendiqué.

Le SHA identifie le contenu du fichier au moment de l'audit, pas un commit. Avant toute modification ou extraction, relire le fichier sur la branche réellement utilisée et comparer son SHA.

## Règles de travail

1. Comprendre le comportement avant de modifier le code.
2. Préserver le comportement existant avant d'ajouter des fonctionnalités.
3. Le Game Core ne dépend ni du navigateur, ni du DOM, ni de Three.js, ni de l'audio.
4. Aucun fichier sans responsabilité justifiée.
5. Aucune dépendance sans utilité explicitée.
6. Pas de complexité décorative, de système générique prématuré ou de raccourci nuisible à la maintenabilité.
7. Tests et documentation font partie du développement.
8. Toute extraction doit avoir des tests ciblés et une validation de non-régression.
9. Distinguer faits, hypothèses, propositions et décisions.
10. Ne pas supprimer le prototype fonctionnel avant validation de son remplacement.

## Mise à jour obligatoire

Après chaque étape :
- mettre à jour project-status.md ;
- corriger l'audit si une observation nouvelle le contredit ;
- enregistrer les décisions structurantes dans decisions/ ;
- documenter les tests exécutés et leurs résultats ;
- préciser le commit ou la version du code réellement examinée.

La conversation peut aider à faire évoluer ces documents, mais ne doit pas être l'unique endroit où un constat ou une décision importante est conservé.
