# Plan de migration, tests et validation

## 1. Objectif

Transformer progressivement le prototype en application TypeScript structurée sans changer le gameplay sans le vouloir.

La migration n'est pas une réécriture visuelle. Elle doit conserver règles, seuils, priorités, transitions de partie, comportement des espèces, interactions, contrôles, rendu et sons autant que possible.

Toute amélioration de gameplay est une tâche distincte de l'extraction.

## 2. Phases

### Phase 0 — Sécuriser le prototype

Objectif : disposer d'une référence vérifiable avant changement.

Actions :
- vérifier branche et dernier commit ;
- relever le SHA de index.html ;
- sauvegarder la version de référence dans Git ;
- lancer le prototype dans le navigateur cible ;
- enregistrer parcours et observations de référence ;
- vérifier erreurs console ;
- vérifier menu, sélection, démarrage, contrôles, pause, fin et retour menu.

Critères :
- référence Git identifiée ;
- lancement local documenté ;
- scénarios de référence reproductibles autant que possible ;
- aucune modification non documentée.

### Phase 1 — Socle minimal

Objectif : préparer les outils sans extraire encore le gameplay.

Stack choisi : Node.js 26 LTS, pnpm, TypeScript strict, Vite, Three.js via pnpm.

Actions :
- confirmer node --version, pnpm --version et chemins utilisés ;
- créer package.json avec scripts explicites ;
- installer uniquement les dépendances nécessaires ;
- créer configuration TypeScript stricte ;
- créer configuration Vite ;
- intégrer le prototype ou le point d'entrée de manière contrôlée ;
- conserver la référence de l'ancien index.html.

Tests :
- installation propre ;
- serveur de développement ;
- build de production ;
- preview du build ;
- contrôle console et chargement des assets.

Critères :
- build reproductible ;
- jeu chargeable ;
- pas de régression visuelle/fonctionnelle connue ;
- dépendances justifiées et verrouillées.

### Phase 2 — Qualité et tests

Outils prévus :
- Vitest pour Core ;
- Playwright pour navigateur ;
- ESLint et Prettier pour qualité/style ;
- GitHub Actions pour automatiser.

Ne pas installer les outils sans configurer leurs scripts et expliquer leur rôle. Chaque outil doit produire une vérification réellement utilisée.

Critères :
- tests exécutables localement ;
- build et tests en CI ;
- formatage/lint reproductibles ;
- documentation des commandes.

### Phase 3 — Modèle de données

Séparer données stables et état dynamique :
- identifiants d'espèces ;
- définitions gameplay ;
- catalogue de présentation distinct ;
- état logique des animaux ;
- état de partie.

Préserver toutes les statistiques historiques, choix de biome/camp, sélection d'espèce, vol, valeurs initiales et difficulté.

Tests :
- toutes les espèces référencées ont une définition ;
- champs obligatoires valides ;
- statistiques préservées ;
- données visuelles non importées par Core.

### Phase 4 — Règles unitaires

Ordre d'extraction :
1. distance et géométrie simple ;
2. camouflage ;
3. perception et vent ;
4. calcul de déplacement ;
5. endurance ;
6. vol et dash ;
7. attaques et esquives ;
8. cri et gel ;
9. IA ;
10. conditions de victoire.

Pour chaque étape :
- identifier fonction historique ;
- relever entrées, sorties, lectures/écritures et effets de bord ;
- écrire test de caractérisation ;
- extraire la règle ;
- remplacer l'appel côté Application ;
- vérifier tests et parcours navigateur ;
- documenter les écarts.

Ne pas extraire move() ou update() en bloc.

### Phase 5 — Simulation et Application

Objectif : faire évoluer Core sans dépendance au rendu.

Contrat conceptuel :
- création d'un état initial ;
- commandes joueur en entrée ;
- pas de simulation ;
- source aléatoire contrôlée ;
- nouvel état et événements en sortie.

Tests :
- déterminisme ;
- pause/reprise ;
- ordre des systèmes ;
- priorités de victoire ;
- fin de partie ;
- absence de tick après fin.

Introduire le pas fixe de manière mesurée. La cible 60 Hz doit être comparée au comportement historique et au ressenti.

### Phase 6 — Adaptateur Client

Le Client :
- collecte clavier/tactile ;
- convertit les entrées en commandes ;
- appelle Application ;
- lit l'état de simulation ;
- met à jour meshes, animations, caméra, HUD et audio ;
- affiche les événements.

Vérifications :
- Core fonctionne sans WebGL ;
- aucun mesh ne traverse la frontière Core ;
- sons déclenchés par Client ;
- caméra n'influence pas les règles ;
- préférences non lues depuis Core.

### Phase 7 — Optimisation

Seulement après stabilité fonctionnelle :
- profilage CPU/GPU ;
- durée de vie des ressources Three.js ;
- instancing ;
- optimisation décors ;
- chargement progressif des assets.

Mesurer avant et après. Ne pas optimiser sur intuition uniquement.

### Phase 8 — Multijoueur (plus tard)

Chantier séparé :
- serveur Node.js + TypeScript faisant autorité ;
- validation des commandes ;
- synchronisation ;
- sessions et matchmaking ;
- gestion des joueurs et résultats.

Colyseus pourra être évalué à ce moment-là. Aucun engagement de dépendance maintenant.

### Première mesure de découpage du bundle

Le build du pilote mesurait 570,79 kB minifiés (142,61 kB gzip) dans un chunk unique. `vite.config.mts` sépare maintenant les modules Three.js dans un chunk nommé `three` via `build.rolldownOptions.output.codeSplitting.groups`, option native de Rolldown utilisée par Vite 8. L'objectif immédiat est d'isoler le coût de la dépendance et de mesurer la taille de chaque chunk, pas de prétendre réduire le poids total : Three.js reste nécessaire au démarrage du pilote. Après `pnpm build`, relever les tailles minifiées et gzip, puis exécuter les six scénarios Playwright pour vérifier le chargement des chunks. Ne pas augmenter `chunkSizeWarningLimit` pour masquer un dépassement.

## 3. Matrice de tests de caractérisation

| Domaine | Cas | Attendu historique |
|---|---|---|
| Initialisation | Animal volant | y initial = 14 |
| Initialisation | Animal terrestre | y initial = 0 |
| Initialisation | Endurance | 100 |
| Initialisation | Partie | 90 s, faim 15 |
| Camouflage | Lent, terrestre, dans une zone | Caché |
| Camouflage | Vitesse exactement 7 | Non caché |
| Perception | Cible cachée | Portée de vue × 0,25 |
| Perception | Cible rapide > 7 à distance < 30 | Détectable par mouvement |
| Perception | Vent favorable à distance < 45 | Détectable si ratio > 0,8 |
| Mouvement | Course avec endurance > 1 | Vitesse sprint |
| Mouvement | Endurance < 5, sans course | Vitesse normale × 0,6 |
| Endurance | Course | Drain dr/seconde |
| Endurance | Mouvement sans course | +6/seconde |
| Endurance | Immobile | +14/seconde |
| Action | Cooldown actif | Action refusée |
| Action | Endurance < 15 | Action refusée |
| Action | Action valide | -15 endurance, cooldown 1,5 |
| Cri | Cooldown | 8 secondes |
| Cri lionne | Distance < 14 | Gel 0,8 seconde |
| Cri autre espèce | Même distance | Pas de gel |
| Attaque ratée | Dash prédateur raté | Faim +14, endurance -18 |
| IA | Proie menacée à moins de 30 | Course si endurance > 8 |
| IA | Adversaire dash à moins de 10 | Esquive possible |
| Victoire | Capture valide | Prédateur gagne |
| Victoire | Proie en dash | Capture non validée |
| Victoire | Refuge à moins de 3 | Proie gagne |
| Victoire | Temps <= 0 | Proie gagne |
| Victoire | Faim >= 100 | Proie gagne |
| Priorité | Capture et refuge simultanés | Capture prioritaire |
| Cycle | Partie terminée | Pas de nouvel update |
| Difficulté | Facile / normal / difficile | Vitesses IA × 0,85 / 1 / 1,12 |

Tester explicitement seuils stricts, valeurs limites et conditions simultanées.

## 4. Niveaux de tests

### Unitaires (Vitest)
Fonctions pures, mouvement, stamina, perception, combat, IA avec hasard contrôlé, victoire.

### Intégration
Création partie, enchaînement systèmes, commandes joueur + IA, fin et statut, pause/reprise, déterminisme sur plusieurs ticks.

### Navigateur (Playwright)
Chargement, menu et sélection, démarrage, déplacement clavier/tactile, options et pause, fin et retour menu, absence d'erreur console, rendu de base. Le pilote isolé couvre le chargement, le canvas, la pause/reprise, le déplacement clavier, la fin de partie et le redémarrage. L'adaptateur tactile ajoute joystick analogique, sprint, esquive, cri, flair, changement de vue et glissement caméra. Les tests tactiles sont validés en émulation navigateur ; un essai sur appareil réel et la couverture des options restent à faire.

Au premier relevé après l'ajout tactile, cinq scénarios Playwright sur six passent : chargement/WebGL, pause/reprise par bouton, pause/reprise par Échap, tactile et fin/retour menu/redémarrage. Le scénario clavier échoue parce qu'il lit le texte du HUD avant que la distance au refuge soit affichée ; il attend désormais explicitement cette donnée avant de mesurer le déplacement. Côté Vitest, 215 tests sur 218 passent : trois tests de l'adaptateur tactile révèlent un `-0` produit par les calculs trigonométriques. L'adaptateur normalise maintenant `-0` en `0`, sans modifier le mouvement. Cette validation est confirmée localement le 25 décembre 2026. Le build conserve un avertissement de chunk Three.js supérieur à 500 kB (543,27 kB minifiés, 134,00 kB gzip) ; il ne doit pas être masqué artificiellement. Les tests navigateur ne remplacent pas les tests unitaires Core.

## 5. Validation visuelle et fonctionnelle

Conserver une référence :
- mêmes espèces et biome ;
- mêmes options graphiques ;
- mêmes dimensions de fenêtre ;
- mêmes contrôles ;
- mêmes séquences si le hasard peut être fixé.

Comparer modèles/proportions, éclairage, végétation, décor, caméra, HUD, audio, transitions et messages.

Une différence visuelle peut être acceptable après mise à jour Three.js, mais elle doit être identifiée et validée explicitement.

## 6. Politique de régression

À chaque étape :
1. tests unitaires concernés ;
2. tests d'intégration ;
3. build ;
4. parcours navigateur pertinent ;
5. comparaison à la référence ;
6. mise à jour documentation ;
7. commit limité et descriptif.

Ne pas fusionner plusieurs changements indépendants si cela rend une régression difficile à diagnostiquer.

## 7. Définition de terminé

Une étape n'est pas terminée parce que le code compile seulement. Elle est terminée quand :
- comportement attendu décrit ;
- tests présents et passants ;
- cas limites pertinents traités ;
- frontière architecturale respectée ;
- build réussi ;
- parcours concerné vérifié ;
- résultats et compromis documentés.
