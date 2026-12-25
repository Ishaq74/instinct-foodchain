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

Le prototype `index.html` reste indépendant et inchangé. Le pilote ne le remplace pas encore.

## 2. Matrice fonctionnelle

| Prototype historique | Équivalent actuel | Parité | Écart / remarque |
|---|---|---|---|
| `dist()` | `core/math/horizontal-distance.ts` | Équivalent | Distance horizontale XZ. |
| `hidden()` | `core/perception/is-hidden.ts` | Équivalent | Vol, seuil de vitesse strict et rayon strictement respectés. |
| `senses()` | `core/perception/can-detect.ts` | Équivalent | Vue, mouvement rapide et vent. Pas d'odorat ou d'ouïe simulés dans le prototype non plus. |
| `act()` | `initialize-action.ts`, `apply-action-to-state.ts`, `advance-animal-frame.ts` | Équivalent logique | Attaque terrestre/aérienne et esquive. Les sons restent côté Client. |
| `cry()` | `core/game/apply-cry.ts` | Équivalent logique | Cooldown, mémoire adverse, flair et gel de la lionne. Son et message restent côté Client. |
| `move()` | `advance-animal-movement.ts` et sous-modules | Équivalent simulation | Déplacement, dash, altitude, limites, endurance et pénalité. Mesh, phase d'animation et sons sont volontairement exclus du Core. |
| `think()` | `decide-animal-behavior.ts`, `advance-animal-ai-frame.ts` | Équivalent logique | Décision, mémoire, poursuite/fuite, opportunités et ordre conditionnel des tirages. |
| `update()` | `advance-match-frame.ts`, Application et Client | Partiel | La simulation est branchée. Les effets audio, les indices de perception, le HUD historique, la caméra et plusieurs effets de présentation ne le sont pas. |
| conditions de fin dans `update()` | `evaluate-victory.ts` | Équivalent | Quatre conditions et priorité historique. |
| progression des timers | `advance-match-timers.ts` | Équivalent | Temps, faim et flair. |
| `start()` | `create-match-state.ts`, `create-pilot-match.ts`, `startMatch()` | Partiel | État Core et cycle de vie présents ; scénario de départ du pilote différent et configuration de sélection absente. |
| `end()` | `match-lifecycle.ts`, `pilot.ts:updatePanels()` | Partiel | État terminal et écran de résultat présents ; statistiques, sons, journal et transition historique ne sont pas tous repris. |
| `world()` | construction de scène dans `pilot.ts` | Absent comme équivalent complet | Le pilote a un décor minimal, pas les quatre mondes historiques. |
| `decor()`, `instance()`, `scatter()` | Quelques géométries dans `pilot.ts` | Absent comme équivalent complet | Végétation, rochers, arbres et instancing historiques non migrés. |
| `model()`, `bird()`, `loft()` | `createAnimalMesh()` | Absent comme équivalent complet | Le pilote utilise deux meshes génériques, pas les modèles spécifiques. |
| `preview()` | Aucun équivalent complet | Absent | Pas de prévisualisation des espèces et biomes. |
| sélection `arena/pick/foe` | Aucun équivalent complet | Absent | Le pilote impose gazelle contre lionne. |
| `panel()`, `apply()`, `save()`, `trans()`, `setLang()` | Aucun équivalent complet | Absent | Options, sauvegarde, raccourcis et localisation historique non migrés. |
| `sound()` | Aucun système audio équivalent | Absent | Audio historique non migré. |
| `say()` | `showMessage()` | Partiel | Messages ponctuels seulement. |
| `look()` et caméra | Contrôles de caméra dans `pilot.ts` | Partiel | Caméra simplifiée ; pas de parité avec les modes et réglages historiques. |
| `clashFrame()` | Aucun équivalent | Absent | Intro cinématique de confrontation non migrée. |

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

La phase d'animation `ph`, les rotations de membres, le mesh et les sons ne sont pas des omissions du Core : ils appartiennent au Client. En revanche, le Client actuel n'a pas encore reconstitué les animations correspondantes.

### 3.3 Actions et IA

Les seuils d'action, durées, vitesses, coûts et conditions d'esquive sont isolés dans le Core. L'IA injecte sa source aléatoire et ne tire que lorsqu'une opportunité existe. Pour l'esquive, le tirage du côté intervient uniquement après le tirage de probabilité et après vérification du cooldown et de l'endurance, comme dans le prototype.

### 3.4 Ordre de frame

Le prototype fait : action joueur, cri, flair manuel, mouvement joueur, décision/mouvement IA, timers, victoire.

Le Core prépare actuellement le cri et le flair avant d'appeler `advanceAnimalFrame()`, qui initialise l'action et avance le joueur. Cet ordre interne est équivalent pour les champs actuels : action et cri modifient des champs disjoints et ne lisent pas les champs modifiés par l'autre. Le commentaire correspondant existe déjà dans `docs/audit/02-gameplay-rules.md`.

L'IA reçoit bien la position et la vitesse du joueur après son déplacement, comme dans le prototype.

### 3.5 Hasard

La logique de décision IA conserve l'ordre des tirages conditionnels à l'intérieur du Core. En revanche, l'ancienne page consommait aussi `R()` pour des effets audio/visuels à chaque frame. Ces tirages cosmétiques n'existent pas dans le pilote actuel. Avec une même graine globale, la séquence aléatoire des décisions IA divergera donc après les premiers effets cosmétiques supprimés. La distribution des décisions n'est pas nécessairement modifiée, mais une parité exacte de replay à graine identique n'est pas établie.

Ne pas réintroduire des tirages cosmétiques dans le Core pour reproduire cet effet de bord. Si le replay déterministe devient une exigence, séparer explicitement les flux aléatoires gameplay et présentation.

## 4. Écarts produit et Client encore ouverts

1. **Sélection et configuration :** le menu du pilote permet maintenant de choisir gazelle ou zèbre comme proie, et lionne ou guépard comme prédateur IA. Le joueur reste la proie et l'IA le prédateur ; difficulté et options historiques ne sont pas encore migrées.
2. **Scénario initial :** `createPilotMatch()` accepte les deux identifiants d'espèce, mais utilise toujours des positions, un refuge, un vent et des zones de camouflage fixes. Le prototype choisit des positions et un refuge avec hasard. Le pilote reste un scénario de test, pas une reproduction des conditions de départ.
3. **Espèces :** les quatre espèces de savane sont sélectionnables et leurs définitions Core pilotent la simulation. Les meshes restent génériques ; les autres espèces des trois biomes restants ne sont pas encore sélectionnables dans le Client.
4. **Biomes :** savane, prairie, forêt et désert ne sont pas reconstruits dans le pilote.
5. **Animations et effets :** locomotion des membres, ailes, saut du lapin, particules, flair directionnel, secousse et effets de confrontation restent à migrer.
6. **Audio :** aucun équivalent complet de `sound()` n'est présent.
7. **Options et persistance :** réglages graphiques, ambiance, volume, sensibilité, raccourcis, langue et sauvegarde ne sont pas migrés.
8. **Capacités par espèce :** le prototype lui-même ne possède pas un système général de compétences. Les différences de gameplay confirmées sont principalement les statistiques, le vol et le gel associé au cri de la lionne. Les capacités annoncées dans les descriptions marketing ne doivent pas être considérées comme des règles historiques existantes.

## 5. Tests présents dans le dépôt

Les tests sont organisés par module Core, Application et Client. La couverture inclut notamment :
- limites de distance, camouflage et détection ;
- mouvement, endurance, dash et pénalité ;
- initialisation/application des actions ;
- décision et frame IA, y compris les tirages aléatoires ;
- cri, timers, état de partie et priorité des victoires ;
- horloge fixe, commandes ponctuelles, cycle de vie et multi-ticks ;
- adaptateurs clavier et tactile ;
- tests navigateur du pilote.

Ces tests prouvent les contrats des modules testés, pas la parité visuelle et fonctionnelle complète avec `index.html`. Il manque encore des parcours comparatifs portant sur le catalogue, les quatre biomes, les menus/options, les animations, l'audio et les effets historiques.

## 6. Priorités de continuation

Ordre proposé, sans changement prématuré de point d'entrée :

1. **Réconcilier la documentation** : mettre à jour `docs/project-status.md` et les tableaux des audits 02/03 qui disent encore que le Core n'est pas branché, en distinguant « branché au pilote » de « parité prototype ».
2. **Compléter le contrat de scénario** : les identifiants d'espèces sont configurables dans le pilote. Extraire ensuite les paramètres de génération du monde pour reproduire les conditions de départ historiques sans mélanger configuration Client et état Core.
3. **Étendre le catalogue de sélection côté Client** : le choix des quatre espèces de savane est branché. Étendre ensuite la sélection aux autres biomes en migrant leurs environnements et en conservant séparées les données visuelles.
4. **Migrer les biomes et les modèles** : un biome et ses espèces à la fois, avec comparaison visuelle.
5. **Migrer les animations, effets, caméra et audio**.
6. **Migrer options, préférences et localisation**.
7. **Comparer des parcours complets prototype/pilote** avant de toucher à `index.html` ou de supprimer `pilot.html`.

## 7. Décision

Le Core de simulation de base est suffisamment structuré et déjà utilisé par le pilote. Le prochain chantier principal n'est donc pas une nouvelle extraction massive de `move()` ou `update()`. C'est la migration progressive du Client et des fonctionnalités de configuration, en commençant par un scénario paramétrable et la sélection d'espèces/biomes.

`index.html` reste la référence historique. `pilot.html` reste le point d'entrée expérimental. Aucun des deux ne doit être renommé ou supprimé à ce stade.
