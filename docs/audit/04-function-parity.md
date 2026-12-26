# Audit 04 — Parité fonctionnelle prototype / application migrée

## 0. Périmètre et niveau de preuve

- Dépôt : `ishaq74/instinct-foodchain`
- Branche examinée : `main`
- Commit de référence : `edce687e53e7fdaf8cf53a38e3245fd92d2f8e51`
- Prototype : `index.html`, blob SHA `08bebf2faf2556c2c24867fced77dbd74273d8ff`
- Nouveau point d'entrée : `pilot.html` → `src/client/pilot.ts`
- Nature : audit statique du code et des tests présents. Aucun test n'a été exécuté dans l'environnement local du développeur pendant cet audit.

Ce document distingue :
- **Équivalent** : la règle historique est reproduite dans le Core, dans le périmètre examiné.
- **Partiel** : la règle existe, mais le raccordement, les variantes ou la présentation restent incomplets.
- **Absent** : aucun équivalent fonctionnel complet n'a été identifié dans l'application migrée.
- **À valider** : la lecture statique ne suffit pas à conclure sur le comportement réel.

Ce document complète les audits 01 à 03. Il ne remplace pas leurs descriptions détaillées des règles.

## 1. Architecture réellement branchée

Le nouveau pilote n'est pas une simple scène Three.js isolée. Sa chaîne de simulation utilise déjà les modules Core :

```text
pilot.html
  └─ src/client/pilot.ts
       ├─ KeyboardMatchInput / TouchMatchInput
       └─ advanceClientMatchFrame
            └─ advanceMatchFixedSteps
                 └─ advanceMatchState
                      └─ advanceMatchFrame
                           ├─ applyCry
                           ├─ advanceAnimalFrame
                           │    └─ advanceAnimalMovement
                           ├─ advanceAnimalAiFrame
                           │    └─ decideAnimalBehavior
                           ├─ advanceMatchTimers
                           └─ evaluateVictory
```

**Conclusion :** le Core est branché au pilote navigateur. Les mentions des audits ou de `docs/project-status.md` qui décrivent encore toutes ces extractions comme « non intégrées » sont devenues obsolètes. Elles doivent être corrigées dans une mise à jour documentaire distincte.

Le prototype `index.html` reste indépendant et inchangé. Le pilote ne le remplace pas encore. Le Client possède maintenant un service audio isolé, sans dépendance ajoutée et sans appel depuis le Core.

## 2. Matrice fonctionnelle

| Prototype historique | Équivalent actuel | Parité | Écart / remarque |
|---|---|---|---|
| `dist()` | `core/math/horizontal-distance.ts` | Équivalent | Distance horizontale XZ. |
| `hidden()` | `core/perception/is-hidden.ts` | Équivalent | Vol, seuil de vitesse strict et rayon strictement respectés. |
| `senses()` | `core/perception/can-detect.ts` | Équivalent | Vue, mouvement rapide et vent. Pas d'odorat ou d'ouïe simulés dans le prototype non plus. |
| `act()` | `initialize-action.ts`, `apply-action-to-state.ts`, `advance-animal-frame.ts` | Équivalent logique | Attaque terrestre/aérienne et esquive. Les sons restent côté Client. |
| `cry()` | `core/game/apply-cry.ts`, `client/effects/create-flair-trail.ts`, `client/audio/create-match-audio.ts` | Équivalent logique et présentation partielle | Cooldown, mémoire adverse, flair et gel de la lionne dans le Core ; le Client anime 14 particules et joue le son synthétisé du cri. |
| `move()` | `advance-animal-movement.ts` et sous-modules | Équivalent simulation | Déplacement, dash, altitude, limites, endurance et pénalité. Mesh, phase d'animation et sons sont volontairement exclus du Core. |
| `think()` | `decide-animal-behavior.ts`, `advance-animal-ai-frame.ts` | Équivalent logique | Décision, mémoire, poursuite/fuite, opportunités et ordre conditionnel des tirages. |
| `update()` | `advance-match-frame.ts`, Application, `pilot.ts`, `client/audio/create-match-audio.ts` | Partiel | Simulation branchée ; flair directionnel et audio de proximité/course/ambiance migrés. Le HUD signale via `canDetect()` si l'IA détecte actuellement le joueur et reprend le retour directionnel historique : flèche vers le prédateur, alerte de danger pour une proie proche, indication de confiance de l'odeur et distance qualitative. Le balancement vertical de la caméra reprend la phase de locomotion historique (facteur 2,5 pour le lapin, 1,4 pour les autres animaux terrestres, amplitude plafonnée à 0,09) ; les animaux volants n'ont pas de balancement. Une secousse verticale discrète est déclenchée à environ neuf impulsions par seconde pendant les déplacements terrestres rapides, puis amortie. Le cadrage, le suivi et d'autres effets de présentation restent à comparer. |
| conditions de fin dans `update()` | `evaluate-victory.ts` | Équivalent | Quatre conditions et priorité historique. |
| progression des timers | `advance-match-timers.ts` | Équivalent | Temps, faim et flair. |
| `start()` | `create-match-state.ts`, `create-pilot-match.ts`, `startMatch()` | Partiel | État Core et cycle de vie présents ; les deux X de départ et le X du refuge sont tirés indépendamment dans les plages historiques. Savane et prairie tirent aussi le vent dans [0, 7], génèrent les 30 zones de camouflage du prototype et conservent les positions Z historiques (prédateur -45, proie 0), puis reconstruisent leur scène avec le même scénario transmis au Core. |
| `end()` | `match-lifecycle.ts`, `pilot.ts:updatePanels()`, `client/audio/create-match-audio.ts` | Partiel | État terminal, écran de résultat et son synthétisé victoire/défaite présents ; durée, faim du prédateur et distance minimale sont maintenant affichées comme dans le prototype. Le journal et la transition historique temporisée ne sont pas repris. |
| `world()` | `src/client/biomes/savanna/create-savanna-environment.ts`, `src/client/biomes/prairie/create-prairie-environment.ts`, `src/client/biomes/forest/create-forest-environment.ts`, `src/client/biomes/desert/create-desert-environment.ts` | Partiel | Les quatre scènes sont raccordées au sélecteur et au cycle de partie. La prairie, la forêt et le désert utilisent chacune leur scénario Core et leur décor dédié. Le désert comprend dunes douces, ciel shader, rochers, buissons arides, cactus, camouflage et refuge ; la gerboise, le fennec et l'aigle royal sont ses espèces jouables. Le changement de biome remplace la scène et libère ses ressources ; l'ambiance jour/crépuscule/nuit reste limitée à la savane. |
| `decor()`, `instance()`, `scatter()` | `src/client/biomes/savanna/create-savanna-decor.ts`, `src/client/biomes/savanna/create-savanna-trees.ts`, `src/client/biomes/savanna/create-savanna-ground.ts`, `src/client/biomes/savanna/create-savanna-sky.ts`, `src/client/biomes/prairie/create-prairie-ground.ts`, `src/client/biomes/prairie/create-prairie-vegetation.ts`, `src/client/biomes/prairie/create-prairie-trees.ts`, `src/client/biomes/forest/create-forest-ground.ts`, `src/client/biomes/forest/create-forest-vegetation.ts`, `src/client/biomes/desert/create-desert-ground.ts`, `src/client/biomes/desert/create-desert-decor.ts` | Partiel | Les rochers, touffes d'herbe, acacias et rochers lointains sont migrés en quatre lots instanciés ; le sol texturé et le ciel shader sont reconstruits. Les touffes d'herbe reprennent le balancement historique : uniforme de temps alimenté par la boucle de rendu et déformation vertex shader indexée par la transformation d'instance. Une couche de 300 particules ambiantes reprend également les poussières flottantes historiques ; sa mise à jour est isolée dans `src/client/biomes/create-biome-atmosphere.ts` et suit la position du joueur sans modifier le Core. Les responsabilités sont séparées par biome : ciel, sol et végétation/décor ont leurs propres modules dans les dossiers prairie, forêt et désert ; la savane possède ses modules ciel, sol, décor et arbres. Savane et prairie reproduisent désormais les 9 000 brins du prototype (6 500 répartis dans les 30 zones de camouflage et 2 500 en terrain ouvert), ainsi que ses 45 arbres à tronc et canopée. Les écarts restants portent sur la comparaison visuelle réelle et les compromis de rendu, pas sur l'organisation des fichiers. |
| `model()`, `bird()`, `loft()` | `client/animals/create-animal-model.ts` | Partiel | Les modèles des treize espèces jouables sont reconstruits et raccordés au pilote : quatre espèces de savane, deux de prairie, quatre de forêt et trois du désert (gerboise/fennec/aigle royal). Les animations de membres, d’ailes et les bonds sont côté Client. Le renard est reconstruit mais reste non jouable. |
| `preview()` | `updateMenuPreview()` et fiche Client de l’espèce sélectionnée dans `src/client/pilot.ts` | Partiel | Le menu affiche les deux modèles 3D sélectionnés et une fiche de l’animal joueur avec description historique et notes vitesse/endurance/perception calculées selon les formules du prototype à partir du catalogue Core. Les changements de rôle, d’espèce, de biome et de langue actualisent la fiche et les modèles. Le cadrage reste à comparer au prototype historique. |
| sélection `arena/pick/foe` | Sélection du biome, du camp et des espèces dans `pilot.html` / `pilot.ts` | Partiel | Le menu propose les quatre biomes et permet de contrôler soit la proie, soit le prédateur ; l'IA contrôle le rôle opposé. La prévisualisation 3D des deux espèces sélectionnées est maintenant présente dans le menu, sur la scène du biome actif. |
| `panel()`, `apply()`, `save()`, `trans()`, `setLang()` | Options Client partielles | Partiel | Volume, sensibilité caméra, difficulté IA, ambiance jour/crépuscule/nuit, exposition, ombres et qualité graphique sont réglables et persistés. La qualité propose `auto`, `low` et `high` ; le mode automatique utilise le contrôleur adaptatif existant, le mode bas réduit la résolution et la densité des instances décoratives, et le mode haut restaure le décor complet avec un plafond de résolution de 2×. Le réglage historique `q` est importé. Les neuf commandes clavier sont reconfigurables avec échange automatique en cas de conflit, persistance et import des anciens réglages `bind/lab`. Les traductions sont portées en français, anglais, espagnol et arabe (direction RTL). Ces lots ont été confirmés verts localement.
| `sound()` | `client/audio/create-match-audio.ts` | Partiel | Les sons synthétiques d'attaque/esquive, cri, flair, impact de confrontation, battement de proximité, course, ambiance discrète et résultat sont reconstruits avec Web Audio API. Le contexte est initialisé depuis le geste de démarrage, suspendu à la pause et utilise son propre générateur aléatoire de présentation. Un gain maître expose un volume global ; le curseur du menu persiste le réglage dans `localStorage`. Les autres préférences audio et l'écoute sur appareils réels restent à valider. |
| `say()` | `showMessage()` | Partiel | Messages ponctuels seulement. |
| `look()` et caméra | Contrôles de caméra dans `pilot.ts` | Partiel | Bascule V entre vue subjective et troisième personne, masquage du modèle en vue subjective, limites de pitch et FOV dynamique repris. Le champ de vision interpole chaque frame vers 92° lorsque la vitesse dépasse 12, sinon vers 72°, avec le facteur historique `dt * 4`. Le balancement et la secousse verticale historiques sont également reproduits dans le Client ; le cadrage et les autres effets de caméra restent à comparer visuellement. |
| `clashFrame()` | `client/effects/create-clash-intro.ts`, `client/audio/create-match-audio.ts` et orchestration dans `pilot.ts` | Partiel | Approche des deux modèles, pose d'impact, orbite et secousse de caméra pendant 3,8 s ; les deux sons historiques de l'impact sont déclenchés une seule fois après 1,8 s. |

## 3. Vérification des règles Core

### 3.1 Perception

La formule de `canDetect()` correspond à celle de `senses()` :
- vue à portée normale ou réduite à 25 % si la cible est cachée ;
- détection du mouvement si la vitesse est strictement supérieure à 7 et la distance strictement inférieure à 30 ;
- détection par vent si la distance est strictement inférieure à 45 et le ratio directionnel strictement supérieur à 0,8.

`isHidden()` reproduit le test historique : cible non volante, vitesse strictement inférieure à 7 et distance strictement inférieure au rayon d'une zone.

### 3.2 Mouvement et endurance

Les modules séparent correctement l'intention de course, le déplacement, l'altitude, le dash et la variation d'endurance. Les conditions observées dans `move()` sont conservées :
- course uniquement avec une entrée non nulle et endurance strictement supérieure à 1 ;
- vitesse normale réduite à 60 % sous 5 d'endurance ;
- récupération de 6 en mouvement sans course, de 14 à l'arrêt ;
- drain propre à l'espèce en course ;
- pénalité de fin de dash prédateur avant la variation continue d'endurance ;
- bornes horizontales à -95 et 95.

La phase d'animation `ph`, les rotations de membres, le mesh et les sons ne sont pas des omissions du Core : ils appartiennent au Client. Le Client reconstruit désormais les sons synthétiques historiques dans `create-match-audio.ts`, sans introduire de logique audio dans la simulation.

### 3.3 Actions et IA

Les seuils d'action, durées, vitesses, coûts et conditions d'esquive sont isolés dans le Core. L'IA injecte sa source aléatoire et ne tire que lorsqu'une opportunité existe. Pour l'esquive, le tirage du côté intervient uniquement après le tirage de probabilité et après vérification du cooldown et de l'endurance, comme dans le prototype.

### 3.4 Ordre de frame

Le prototype fait : action joueur, cri, flair manuel, mouvement joueur, décision/mouvement IA, timers, victoire.

Le Core prépare actuellement le cri et le flair avant d'appeler `advanceAnimalFrame()`, qui initialise l'action et avance le joueur. Cet ordre interne est équivalent pour les champs actuels : action et cri modifient des champs disjoints et ne lisent pas les champs modifiés par l'autre. Le commentaire correspondant existe déjà dans `docs/audit/02-gameplay-rules.md`.

L'IA reçoit bien la position et la vitesse du joueur après son déplacement, comme dans le prototype.

### 3.5 Hasard

La logique de décision IA conserve l'ordre des tirages conditionnels à l'intérieur du Core. En revanche, l'ancienne page consommait aussi `R()` pour des effets audio/visuels à chaque frame. Le Client possède maintenant un générateur de présentation privé pour l'audio ; ces tirages ne consomment donc pas la source aléatoire injectée au Core. Avec une même graine globale, la séquence aléatoire des décisions IA diverge toujours de l'ancien prototype, car les anciens tirages cosmétiques globaux ne sont pas réintroduits. La distribution des décisions n'est pas nécessairement modifiée, mais une parité exacte de replay à graine identique n'est pas établie.

Ne pas réintroduire des tirages cosmétiques dans le Core pour reproduire cet effet de bord. Si le replay déterministe devient une exigence, séparer explicitement les flux aléatoires gameplay et présentation.

### 3.7 Atmosphère des quatre biomes

La savane conserve ses 300 poussières flottantes historiques ; la prairie, la forêt et le désert disposent respectivement de 220 particules de pollen, 140 particules de sous-bois et 180 grains de poussière. Les quatre configurations atmosphériques sont centralisées dans leurs modules `*-presentation.ts`, au même titre que les couleurs et les paramètres de décor. `src/client/biomes/create-biome-atmosphere.ts` est l'unique implémentation de création et de mise à jour : initialisation déterministe, dérive, retombée, rebouclage horizontal et suivi du joueur. Son générateur pseudo-aléatoire local ne consomme pas le flux du Core. Les placements de décor des quatre biomes utilisent également `createBiomeVisualRandom()` avec des graines distinctes ; les constructeurs de scène ne consomment plus `Math.random`. La mise à jour utilise le temps de rendu, pas les ticks de simulation.

### 3.6 Retour directionnel de l'instinct

Le Client reprend la présentation historique de `index.html` sans ajouter de perception au Core :
- une proie reçoit une alerte rouge lorsque le prédateur est à moins de 40 unités, ou lorsqu'il effectue un dash à moins de 60 ;
- lorsque le flair est actif, la flèche pointe vers l'adversaire et le vent fournit le même seuil de confiance directionnelle (> 0,3) que le prototype ;
- une direction incertaine est visuellement atténuée et légèrement brouillée ;
- le texte distingue danger, odeur nette ou faible, et proximité ;
- les libellés sont localisés en français, anglais, espagnol et arabe.

La distance, le rôle, le dash et le vent proviennent de l'état du match. Cette indication est une présentation Client et ne change ni `canDetect()`, ni l'IA, ni les conditions de victoire.

## 4. Écarts produit et Client encore ouverts

1. **Sélection et configuration :** le menu permet de choisir les quatre biomes, le camp du joueur (proie ou prédateur) et les espèces compatibles ; l'IA prend le rôle opposé. Le biome, le rôle du joueur et les deux espèces sélectionnées sont persistés puis restaurés après validation par le catalogue Core et les options du biome ; l'ambiance jour/crépuscule/nuit n'est active qu'en savane. Difficulté IA, sensibilité caméra, volume et réglages graphiques restent migrés avec persistance.
2. **Scénario initial :** `src/client/biomes/savanna/savanna-pilot.ts`, `src/client/biomes/prairie/prairie-pilot.ts`, `src/client/biomes/forest/forest-pilot.ts` et `src/client/biomes/desert/desert-pilot.ts` implémentent le contrat partagé `PilotScenario`. Au lancement d'un match, `randomizePilotScenario()` tire les coordonnées X des deux animaux dans [-15, 15] et celle du refuge dans [-30, 30]. Pour la savane et la prairie, il tire aussi le vent dans [0, 7], conserve les Z historiques (prédateur -45, proie 0) et génère les 30 zones historiques : X et Z dans [-80, 80], rayon dans [5, 11]. Le scénario source reste immuable ; Web Crypto est indépendant du flux `Math.random` consommé par l'IA. Le pilote reconstruit la scène avec le scénario tiré avant de créer le match, de sorte que les zones visibles et les zones transmises au Core sont exactement les mêmes. Forêt et désert gardent leurs quatre zones fixes propres à leur conception.
3. **Données visuelles :** chaque biome possède une configuration de présentation et un constructeur de scène dédié. La savane dispose de son sol texturé, de son ciel shader, de ses zones de camouflage, de son refuge et de lots décoratifs instanciés. Prairie, forêt et désert possèdent également leurs sols, ciels, décors, zones de camouflage et refuges spécifiques. Les quatre biomes utilisent `createBiomeVisualRandom()` avec des graines distinctes, isolées du hasard de simulation. Le détail des couches et animations encore différentes du prototype reste à comparer.
4. **Espèces et représentation :** les treize espèces jouables des quatre biomes sont transmises à la simulation et utilisent leurs modèles dédiés. Le renard est reconstruit mais non jouable.
5. **Biomes :** les quatre biomes sont raccordés au menu et au cycle de partie. Chaque biome lance ses espèces et son scénario propres ; les tests navigateur couvrent sélection, persistance, scène, espèces, démarrage du match et absence d'erreurs navigateur.
6. **Animations et effets :** locomotion des membres, ailes des oiseaux, bonds du lapin, du lièvre et de la gerboise, poussières ambiantes, flair directionnel à 14 particules et introduction cinématique de confrontation sont migrés côté Client. Le vent anime maintenant la végétation des quatre biomes via un shader partagé ; l'impact sonore historique est déclenché une fois au seuil de 1,8 s.
7. **Audio :** les sons synthétiques connus du prototype sont reconstruits dans `create-match-audio.ts` avec Web Audio API. Le volume global et sa persistance sont migrés ; l'écoute sur appareils réels reste à valider.
8. **Options et persistance :** volume, sensibilité caméra, difficulté IA, ambiance, exposition, ombres, modes de qualité graphique, neuf commandes clavier reconfigurables, langues fr/en/es/ar et configuration de sélection (biome, rôle, espèces) sont portés côté Client avec persistance et import des préférences historiques correspondantes. Ces lots ont été validés localement. La sauvegarde complète de la configuration de partie reste à migrer.
9. **Capacités par espèce :** le prototype lui-même ne possède pas un système général de compétences. Les différences de gameplay confirmées sont principalement les statistiques, le vol et le gel associé au cri de la lionne. Les capacités annoncées dans les descriptions marketing ne doivent pas être considérées comme des règles historiques existantes.

## 5. Tests présents dans le dépôt

Les tests sont organisés par module Core, Application et Client. La couverture inclut notamment :
- limites de distance, camouflage et détection ;
- mouvement, endurance, dash et pénalité ;
- initialisation/application des actions ;
- décision et frame IA, y compris les tirages aléatoires ;
- cri, timers, état de partie et priorité des victoires ;
- horloge fixe, commandes ponctuelles, cycle de vie et multi-ticks ;
- adaptateurs clavier et tactile ;
- ambiance jour/crépuscule/nuit, teintes du ciel et du brouillard, intensités lumineuses et retour sans cumul ;
- tests navigateur du pilote, dont la persistance des réglages graphiques et de biome, les quatre biomes, le changement de listes d'espèces et le démarrage des matchs correspondants.

Ces tests prouvent les contrats des modules testés, pas la parité visuelle et fonctionnelle complète avec `index.html`. Il manque encore des parcours comparatifs portant sur le catalogue, les menus/options, les animations et les effets historiques ; l'audio doit aussi être écouté sur des appareils réels.

## 6. Priorités de continuation

Ordre proposé, sans changement prématuré de point d'entrée :

1. **Valider localement les quatre biomes et les deux rôles** : exécuter TypeScript, tests unitaires, E2E et build ; vérifier la sélection, la persistance, les espèces, les scènes et les démarrages de match.
2. **Comparer les quatre biomes au prototype** : vérifier les parcours complets, les règles, les capacités, les conditions de victoire et les limites de présentation restantes.
3. **Compléter la savane** : vérifier les couches de décor historiques restantes et comparer visuellement les environnements avec le prototype.
4. **Valider l'audio sur appareils réels** et comparer des parcours complets prototype/pilote.
5. **Transition du point d'entrée** : seulement après la parité, décider du devenir de `index.html` et de `pilot.html`.

## 7. Décision

Le Core de simulation de base est suffisamment structuré et déjà utilisé par le pilote. Le prochain chantier principal n'est donc pas une nouvelle extraction massive de `move()` ou `update()`. Les quatre biomes sont maintenant raccordés au Client ; le travail restant porte sur la comparaison complète avec le prototype et la migration des écarts de présentation et d'interaction.

`index.html` reste la référence historique. `pilot.html` reste le point d'entrée expérimental. Aucun des deux ne doit être renommé ou supprimé à ce stade.


### Retour de détection dans le HUD

Le HUD du pilote appelle `canDetect()` avec la définition et la position de l'IA, la position/vitesse du joueur, le vent et les zones de camouflage. Il affiche l'avertissement localisé « vous êtes repéré » lorsque l'IA détecte actuellement le joueur. Cela reproduit l'indicateur du prototype, sans confondre la mémoire de poursuite `knownTarget` de l'IA avec une détection dans la frame courante. Le test E2E vérifie le cas initial de la savane où le joueur est dans le champ de vision de la lionne.

### Variation des positions de départ

Le lancement d'un match crée une copie du scénario du biome et tire les deux X animaux et le X du refuge dans les plages historiques. Pour la savane et la prairie, le vent et les 30 zones de camouflage sont également générés ; la scène est reconstruite avec ces données avant la création du match. Web Crypto garde ces tirages séparés de l'IA. Les scénarios sources restent immuables ; les Z des animaux restent définis par biome. Les marqueurs visuels suivent l'abscisse du refuge Core.

### Statistiques de fin de match

Le Client suit la distance minimale entre les deux animaux pendant la simulation. À la fin du match, l’écran de résultat affiche la durée écoulée, la faim du prédateur plafonnée à 100 % et cette distance minimale à une décimale, en complément de la raison de victoire. Ces métriques sont calculées et présentées côté Client ; elles ne modifient pas le Core.

### Configuration de sélection persistée

Le rôle du joueur et les identifiants des espèces joueur/IA sont enregistrés dans une clé dédiée du stockage Client. À la restauration, les identifiants sont vérifiés dans le catalogue Core, puis les listes sont recalculées selon le biome et les rôles opposés. Les valeurs devenues incompatibles ne sont pas conservées. Un test E2E couvre le rechargement dans un même biome puis le changement de biome et un nouveau rechargement.


## 8. Animation de la végétation par le vent

Le module Client `apply-biome-wind.ts` injecte une oscillation légère dans le vertex shader des matériaux instanciés. Une horloge commune, mise à jour par la boucle de rendu, évite quatre animations indépendantes. Les amplitudes sont des paramètres de présentation : savane 0,22 (valeur historique), prairie 0,13, forêt 0,075 et désert 0,035. Les herbes de prairie, canopées/arbustes/fougères de forêt et buissons du désert sont concernés ; les éléments rigides ne sont pas déformés. La clé de cache du programme shader inclut l'amplitude et les hooks préexistants sont préservés. Les tests unitaires vérifient l'injection, le partage de l'uniforme et le raccordement des matériaux à chaque biome. Le rendu WebGL réel reste à valider dans la suite navigateur et sur appareils représentatifs.
