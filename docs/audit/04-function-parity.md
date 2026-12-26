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
| `update()` | `advance-match-frame.ts`, Application, `pilot.ts`, `client/audio/create-match-audio.ts` | Partiel | Simulation branchée ; flair directionnel et audio de proximité/course/ambiance migrés. Les secousses de caméra, le HUD historique et d'autres effets de présentation restent différents. |
| conditions de fin dans `update()` | `evaluate-victory.ts` | Équivalent | Quatre conditions et priorité historique. |
| progression des timers | `advance-match-timers.ts` | Équivalent | Temps, faim et flair. |
| `start()` | `create-match-state.ts`, `create-pilot-match.ts`, `startMatch()` | Partiel | État Core et cycle de vie présents ; le scénario savane, prairie ou forêt est injecté selon le biome choisi. Les scénarios restent déterministes et ne reproduisent pas encore la génération aléatoire historique. |
| `end()` | `match-lifecycle.ts`, `pilot.ts:updatePanels()`, `client/audio/create-match-audio.ts` | Partiel | État terminal, écran de résultat et son synthétisé victoire/défaite présents ; statistiques, journal et transition historique ne sont pas tous repris. |
| `world()` | `create-savanna-environment.ts`, `create-prairie-environment.ts`, `create-forest-environment.ts` | Partiel | Les scènes savane, prairie et forêt sont raccordées au sélecteur et au cycle de partie. La prairie utilise son scénario Core, sa scène dédiée (sol, ciel, herbes, haies, fleurs, rochers, collines, mare, camouflage et refuge) et les espèces lapin/faucon. La forêt utilise son scénario Core, sa scène de forêt tempérée (ciel shader, sol, 190 arbres instanciés, sous-bois, fougères, rochers, troncs, camouflage et refuge) et les espèces cerf/lièvre contre loup/lynx. Le changement de biome remplace la scène et libère ses ressources ; l'ambiance jour/crépuscule/nuit reste limitée à la savane. Le désert reste absent. |
| `decor()`, `instance()`, `scatter()` | `create-savanna-decor.ts`, `create-savanna-ground.ts`, `create-savanna-sky.ts` | Partiel | Les rochers, touffes d'herbe, acacias et rochers lointains sont migrés en quatre lots instanciés ; le sol texturé et le ciel shader sont reconstruits. Les touffes d'herbe reprennent le balancement historique : uniforme de temps alimenté par la boucle de rendu et déformation vertex shader indexée par la transformation d'instance. Une couche de 300 particules ambiantes reprend également les poussières flottantes historiques ; sa mise à jour est isolée dans `create-savanna-atmosphere.ts` et suit la position du joueur sans modifier le Core. Les autres couches de décor, les variantes des autres biomes et les effets animés restent à migrer. |
| `model()`, `bird()`, `loft()` | `client/animals/create-animal-model.ts` | Partiel | Les modèles historiques et forestiers sont reconstruits ; les quatre espèces de savane, les deux espèces prairie (lapin/faucon) et les quatre espèces forêt (cerf/lièvre/loup/lynx) sont raccordées au pilote. Les animations de membres, d’ailes et les bonds des lagomorphes sont côté Client. Les espèces désert ne sont pas encore jouables. |
| `preview()` | Aucun équivalent complet | Absent | Pas de prévisualisation des espèces et biomes. |
| sélection `arena/pick/foe` | Sélection de biome et d'espèces dans `pilot.html` / `pilot.ts` | Partiel | Le menu propose savane (gazelle/zèbre contre lionne/guépard), prairie (lapin contre faucon) et forêt (cerf/lièvre contre loup/lynx). Le rôle du joueur reste proie et celui de l'IA prédateur ; le désert et la prévisualisation restent absents. |
| `panel()`, `apply()`, `save()`, `trans()`, `setLang()` | Options Client partielles | Partiel | Volume, sensibilité caméra, difficulté IA, ambiance jour/crépuscule/nuit, exposition, ombres et qualité graphique sont réglables et persistés. La qualité propose `auto`, `low` et `high` ; le mode automatique utilise le contrôleur adaptatif existant, le mode bas réduit la résolution et la densité des instances décoratives, et le mode haut restaure le décor complet avec un plafond de résolution de 2×. Le réglage historique `q` est importé. Les neuf commandes clavier sont reconfigurables avec échange automatique en cas de conflit, persistance et import des anciens réglages `bind/lab`. Les traductions sont portées en français, anglais, espagnol et arabe (direction RTL). Ces lots ont été confirmés verts localement.
| `sound()` | `client/audio/create-match-audio.ts` | Partiel | Les sons synthétiques d'attaque/esquive, cri, flair, impact de confrontation, battement de proximité, course, ambiance discrète et résultat sont reconstruits avec Web Audio API. Le contexte est initialisé depuis le geste de démarrage, suspendu à la pause et utilise son propre générateur aléatoire de présentation. Un gain maître expose un volume global ; le curseur du menu persiste le réglage dans `localStorage`. Les autres préférences audio et l'écoute sur appareils réels restent à valider. |
| `say()` | `showMessage()` | Partiel | Messages ponctuels seulement. |
| `look()` et caméra | Contrôles de caméra dans `pilot.ts` | Partiel | Caméra simplifiée ; pas de parité avec les modes et réglages historiques. |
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

## 4. Écarts produit et Client encore ouverts

1. **Sélection et configuration :** le menu permet de choisir la savane (gazelle/zèbre contre lionne/guépard) ou la prairie (lapin contre faucon). Le rôle du joueur reste proie et celui de l'IA prédateur. Le biome sélectionné est persisté ; l'ambiance jour/crépuscule/nuit n'est active qu'en savane. Difficulté IA, sensibilité caméra, volume et réglages graphiques restent migrés avec persistance.
2. **Scénario initial :** `src/client/scenarios/savanna-pilot.ts` définit désormais un contrat `PilotScenario` et les données déterministes de départ (positions, refuge, vent, zones). `createPilotMatch()` transforme ces données en état Core ; le rendu lit les coordonnées de refuge et les zones nécessaires à la scène. Le prototype choisit des positions et un refuge avec hasard : cette génération n'est pas encore migrée.
3. **Données visuelles :** `savanna-presentation.ts` regroupe les paramètres de présentation. `create-savanna-environment.ts` construit la scène, le sol, les zones de camouflage et le refuge ; `create-savanna-decor.ts` construit les rochers, touffes, acacias et rochers lointains en lots instanciés. La couche décorative finale de la savane est donc partiellement migrée. Le ciel shader et le sol texturé sont désormais migrés. Le balancement au vent des touffes instanciées et les poussières flottantes ambiantes sont migrés ; les autres couches de végétation animée et les modèles restent à migrer.
4. **Espèces et représentation :** les quatre espèces de savane, les deux espèces prairie (lapin/faucon) et les quatre espèces forêt (cerf/lièvre/loup/lynx) sont transmises à la simulation et utilisent leurs modèles dédiés. Le renard est reconstruit mais non jouable ; les espèces désert ne sont pas encore jouables.
5. **Biomes :** savane, prairie et forêt sont raccordées au menu et au cycle de partie. La forêt lance le cerf ou le lièvre contre le loup ou le lynx avec son scénario et sa scène propres. Les tests navigateur couvrent le changement, la persistance du choix, les listes d'espèces, le démarrage du match et l'absence d'erreurs navigateur. Le désert n'est pas reconstruit.
6. **Animations et effets :** locomotion des membres, ailes, saut du lapin, poussières ambiantes, flair directionnel à 14 particules et introduction cinématique de confrontation sont migrés côté Client. L'impact sonore historique est déclenché une fois au seuil de 1,8 s.
7. **Audio :** les sons synthétiques connus du prototype sont reconstruits dans `create-match-audio.ts` avec Web Audio API. Le volume global et sa persistance sont migrés ; l'écoute sur appareils réels reste à valider.
8. **Options et persistance :** volume, sensibilité caméra, difficulté IA, ambiance, exposition, ombres, modes de qualité graphique, neuf commandes clavier reconfigurables et langues fr/en/es/ar sont portés côté Client avec persistance et import des préférences historiques correspondantes. Ces lots ont été validés localement. La sauvegarde complète de la configuration de partie reste à migrer.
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
- tests navigateur du pilote, dont la persistance des réglages graphiques et de biome, le changement de listes d'espèces et le démarrage d'une partie prairie.

Ces tests prouvent les contrats des modules testés, pas la parité visuelle et fonctionnelle complète avec `index.html`. Il manque encore des parcours comparatifs portant sur le catalogue, les quatre biomes, les menus/options, les animations et les effets historiques ; l'audio doit aussi être écouté sur des appareils réels.

## 6. Priorités de continuation

Ordre proposé, sans changement prématuré de point d'entrée :

1. **Valider la prairie intégrée** : exécuter TypeScript, tests unitaires, E2E et build ; vérifier le changement de biome, la persistance, le match lapin/faucon et l'absence de régression savane.
2. **Migrer le désert** : construire son scénario, sa scène, ses espèces et animations, puis le raccorder au pilote.
3. **Compléter la savane** : vérifier les couches de décor historiques restantes et comparer visuellement les environnements avec le prototype.
4. **Valider l'audio sur appareils réels** et comparer des parcours complets prototype/pilote.
5. **Transition du point d'entrée** : seulement après la parité, décider du devenir de `index.html` et de `pilot.html`.

## 7. Décision

Le Core de simulation de base est suffisamment structuré et déjà utilisé par le pilote. Le prochain chantier principal n'est donc pas une nouvelle extraction massive de `move()` ou `update()`. C'est la migration progressive du Client : scènes forêt et désert, espèces/animations correspondantes, puis comparaison complète avec le prototype.

`index.html` reste la référence historique. `pilot.html` reste le point d'entrée expérimental. Aucun des deux ne doit être renommé ou supprimé à ce stade.
