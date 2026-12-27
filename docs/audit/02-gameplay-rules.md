> **Portée historique :** cet audit décrit les règles observées dans le prototype monolithique au moment de son inventaire. Il sert de référence de caractérisation et de comparaison. Il ne signifie pas que ces règles sont absentes de l'application : une grande partie est maintenant implémentée dans `src/core/` et utilisée par l'application `index.html`. Pour l'état courant, lire [docs/project-status.md](../project-status.md) et [l'audit de parité](04-function-parity.md).

> Le prototype historique observé lors de cet audit est désormais conservé sous `prototype.html`. Les références à son ancien nom sont historiques.


# Audit 02 — Règles de gameplay observées

## 0. Statut

Ce document décrit les règles rapportées par l'analyse statique de prototype.html au SHA 08bebf2faf2556c2c24867fced77dbd74273d8ff.

- **OBSERVÉ / rapporté par lecture statique** : formule, seuil ou comportement identifié.
- **À VÉRIFIER** : comportement à confirmer par tests exécutables.
- **PROPOSÉ** : façon de représenter la règle dans le futur Core.

Ce document est un contrat de préservation du comportement historique, pas une approbation de l'équilibrage actuel.

## 1. Biomes et espèces

### Données initiales

Le tableau D contient initialement deux biomes :
- savane : lionne contre gazelle ;
- prairie : faucon contre lapin.

Chaque biome contient des paramètres visuels (ciel, sol, herbe, facteur de hauteur) et une définition de prédateur et de proie.

Champs des définitions animales :

| Champ historique | Signification rapportée | Nature |
|---|---|---|
| n | Nom affiché | Présentation / catalogue |
| m | Type de modèle | Client |
| v | Vitesse normale | Gameplay |
| s | Vitesse de sprint | Gameplay |
| dr | Drain d'endurance pendant la course | Gameplay |
| see | Portée de vue | Gameplay |
| eye | Hauteur de l'œil / caméra | Présentation |
| fly | Indique le vol | Gameplay : modifie altitude et actions |

Les définitions sont copiées dans l'état dynamique de chaque animal au démarrage, puis complétées avec des champs d'état.

### Catalogue étendu

L'audit a relevé :
- savane : lionne, guépard, gazelle, zèbre ;
- prairie : faucon, renard, lapin ;
- forêt : loup, lynx, cerf, lièvre ;
- désert : fennec, aigle royal, gerboise.

Les identifiants de modèles sont parfois réutilisés pour des espèces supplémentaires (loup basé sur le modèle du renard, lynx sur celui du guépard, cerf sur celui de la gazelle, etc.). Les correspondances de rendu doivent rester dans le Client.

D ne représente pas seul tout le catalogue : R_ conserve plusieurs choix par biome et par camp. Au lancement, les espèces sélectionnées sont injectées dans D[arena][camp], puis start() consomme ces définitions.

### Données stables et état dynamique

| Champ | Rôle historique |
|---|---|
| k | Camp : prédateur ou proie |
| x, y, z | Position |
| a | Angle/orientation |
| st | Endurance, initialisée à 100 |
| cd | Cooldown d'action |
| cc | Cooldown du cri (8 secondes), décrémenté dans `move()` |
| dash | Durée restante du dash |
| froze | Durée restante du gel |
| sp | Vitesse courante |
| ph | Phase d'animation |
| known | Dernière position connue de l'adversaire et âge |
| mesh | Objet Three.js représentant l'animal |
| vx, vy, vz | Vélocité utilisée notamment pendant le dash |

Séparation cible :
- définition stable : vitesses, coût d'endurance, vue, capacité de vol, identifiant d'espèce et camp ;
- état Core : position, orientation utile au gameplay, endurance, cooldowns, dash, gel, vitesse, vélocité et mémoire de cible ;
- présentation Client : mesh, phase d'animation, modèle, palette, proportions et hauteur de caméra.

Ne pas supposer que eye est une donnée de simulation : l'audit le classe comme hauteur d'œil/caméra.

## 2. Initialisation

start(i, side) :
1. sélectionne D[i] ;
2. appelle world(d), qui construit la scène et retourne les zones d'herbe ;
3. crée le prédateur et la proie avec les définitions du biome ;
4. attribue une position horizontale aléatoire dans [-15, 15] ;
5. place le prédateur à z = -45 et la proie à z = 0 ;
6. place un animal volant initialement à y = 14, sinon y = 0 ;
7. initialise l'endurance à 100, les cooldowns et les vélocités ;
8. construit le refuge à x aléatoire dans [-30, 30], z = 75 ;
9. construit des éléments graphiques de refuge et de particules ;
10. crée G, qui mélange état Core et Client ;
11. affecte me et ai selon le camp du joueur ;
12. initialise des éléments d'interface et l'audio.

Le nombre de zones d'herbe rapporté est de 30, générées dans world(). Les détails de placement visuel et les limites exactes doivent être relus avant reproduction.

### Paramètres initiaux rapportés

| Paramètre | Valeur |
|---|---:|
| Temps de partie | 90 secondes |
| Faim initiale | 15 |
| Endurance initiale | 100 |
| Altitude initiale si volant | 14 |
| Position z initiale prédateur | -45 |
| Position z initiale proie | 0 |
| Refuge | z = 75, x aléatoire dans [-30, 30] |

## 3. Camouflage et perception

### hidden(a)

Règle rapportée :

~~~js
!a.fly &&
a.sp < 7 &&
G.patches.some(p => Math.hypot(a.x - p.x, a.z - p.z) < p.r)
~~~

Un animal est caché si :
- il ne vole pas ;
- sa vitesse courante est strictement inférieure à 7 ;
- il se trouve à l'intérieur du rayon d'au moins une zone d'herbe.

Bornes :
- vitesse exactement 7 : pas caché ;
- distance exactement égale au rayon : pas caché, comparaison stricte ;
- un animal volant n'est jamais caché par cette règle.

### senses(observer, target)

Règle rapportée :

~~~js
const d = dist(observer, target);

d < observer.see * (hidden(target) ? 0.25 : 1)
|| (target.sp > 7 && d < 30)
|| (
  d < 45 &&
  (
    (observer.x - target.x) * Math.cos(G.wind) +
    (observer.z - target.z) * Math.sin(G.wind)
  ) / d > 0.8
)
~~~

Trois canaux :
1. **Vue** : portée observer.see, réduite à 25 % si la cible est cachée.
2. **Mouvement** : cible dont la vitesse est strictement supérieure à 7 détectable à moins de 30 unités.
3. **Vent / direction** : à moins de 45 unités, le produit directionnel normalisé doit être strictement supérieur à 0,8.

Ce n'est pas un système complet d'odorat et d'ouïe. Le vent agit comme une condition directionnelle dans la perception ; les herbes influencent la vue via hidden().

### Cas limites à tester

- distance nulle : la formule du vent divise par d ; le premier terme peut court-circuiter l'expression si la portée de vue est positive, mais le cas doit être traité explicitement ;
- portée de vue nulle ou négative ;
- cible à vitesse exactement 7 ;
- cible dans l'herbe à vitesse exactement 7 ;
- distance exactement 30, 45 ou au rayon de la zone ;
- chevauchement de zones ;
- cible volante dans l'herbe ;
- directions du vent aux limites angulaires.

Ne pas modifier les seuils pendant l'extraction sans décision de gameplay explicite.

## 4. Déplacement, vol et endurance

### Déplacement horizontal

move() borne les coordonnées horizontales :
- x dans [-95, 95] ;
- z dans [-95, 95].

La vitesse dépend de la demande de course et de l'endurance :
- course possible si demandée, direction non nulle et endurance > 1 ;
- vitesse de course : s ;
- vitesse normale : v ;
- si endurance < 5 et que l'animal ne court pas, vitesse normale réduite à 60 %.

Les détails de normalisation et d'intégration doivent être relus avant extraction.

### Première extraction : locomotion horizontale hors dash

Le module `src/core/movement/calculate-movement.ts` isole uniquement le calcul de locomotion ordinaire. Il ne traite pas le dash, le vol, les cooldowns, l'endurance elle-même, ni les animations. Il reçoit des valeurs simples et retourne position horizontale, angle, vitesse mesurée, indicateur de course et présence d'une intention de mouvement.

Comportements caractérisés par tests :
- normalisation de la direction avant application de la vitesse ;
- sprint demandé seulement si direction non nulle et endurance strictement supérieure à 1 ;
- vitesse normale réduite à 60 % si endurance strictement inférieure à 5 ;
- gel : déplacement bloqué, mais intention et décision de course conservées pour ne pas modifier la règle d'endurance historique ;
- bornes horizontales [-95, 95] ;
- vitesse calculée à partir du déplacement réel après application des bornes ;
- angle actualisé uniquement lorsqu'un déplacement est possible.

Cette fonction est une extraction pure et n'est pas encore appelée par le prototype. Le raccordement sera une étape distincte, après validation locale des tests et du build.

### Endurance

Règles rapportées :
- pendant la course : drain de dr par seconde ;
- déplacement sans course : récupération de 6 par seconde ;
- immobile : récupération de 14 par seconde ;
- endurance bornée entre 0 et 100.

Le seuil de course est strictement st > 1. Le ralentissement est lié au seuil st < 5.

#### Extraction du calcul continu

Le module `src/core/movement/calculate-stamina.ts` isole la variation continue d'endurance. Il reçoit l'endurance courante, le drain propre à l'espèce, l'état de course, l'intention de déplacement et le delta temporel. Il retourne une endurance bornée entre 0 et 100.

L'ordre des règles est conservé : la course applique le drain ; sinon, une intention de déplacement récupère 6 par seconde ; sans intention de déplacement, la récupération est de 14 par seconde. La fonction ne décide pas elle-même si l'animal court : cette décision appartient à l'orchestration du mouvement.

Le coût supplémentaire de 18 après un dash raté reste un effet distinct, appliqué par le code appelant avant la variation continue de la frame. Cette fonction est pure, testée et pas encore intégrée au prototype.

### Vol

- Les animaux avec fly démarrent à y = 14.
- Hors dash, l'altitude revient vers y = 14 avec une vitesse verticale maximale rapportée de 6 unités par seconde.
- Le dash aérien utilise une vélocité verticale.
- Lorsque l'animal volant atteint le sol (y <= 0,3 selon le relevé), le dash prend fin et le cas peut compter comme attaque ratée pour le prédateur.

#### Extraction du retour à l'altitude de vol

Le module `src/core/movement/calculate-flight-altitude.ts` isole le retour automatique vers l'altitude 14. Il applique une variation maximale de 6 unités par seconde, dans les deux sens, et ne dépasse pas la cible. Il reçoit uniquement l'altitude et le delta de temps : l'orchestration doit l'appeler pour un animal volant lorsqu'aucun dash n'est actif.

Le calcul ne modifie ni la position horizontale, ni le dash, ni les animations d'ailes. Il est pur, couvert par des tests de caractérisation et n'est pas encore intégré au prototype.

Il faut distinguer le vol comme propriété de simulation et les ailes comme animation Client.

### Dash : progression et fin

Le module `src/core/movement/advance-dash.ts` isole la progression d'un dash déjà actif. Il calcule la position à partir de la vélocité et du delta de frame, diminue la durée restante et détermine si le dash se termine.

Les comportements conservés :
- la position horizontale est avancée de `vx * dt` et `vz * dt` ;
- la durée restante est diminuée de `dt` ;
- pour un prédateur volant, l'altitude est avancée de `vy * dt` et bornée par le plancher `0,3` ;
- le dash prend fin lorsque sa durée atteint zéro ou lorsqu'un animal volant est au plancher ;
- le déplacement de la frame entière est appliqué même si la durée restante est inférieure à `dt`, comme dans le prototype ;
- les bornes du monde et les effets de gameplay ne sont pas appliqués par cette fonction.

La fonction signale séparément `isFailedPredatorDash` lorsque le dash terminé appartient à un prédateur. Le code appelant reste responsable des effets historiques : faim +14, endurance -18 et message. Le module ne crée pas le dash : l'initialisation de la durée et des vélocités dans `act()` reste à extraire séparément.

Cette fonction est pure, testée et non intégrée au prototype.

### Dash raté

Dans le prototype, la fin d'un dash de prédateur déclenche une attaque ratée : faim +14 et endurance -18. La fin d'un dash de proie ne déclenche pas ces pénalités.

## 4.1 Orchestration de déplacement extraite

Le module `src/core/movement/advance-animal-movement.ts` coordonne maintenant, pour un animal et une frame :
- la décrémentation du cooldown d'action et du temps de gel ;
- le choix entre déplacement normal et progression d'un dash déjà actif ;
- le retour en altitude des animaux volants hors dash ;
- le plafonnement des coordonnées X/Z et le calcul de vitesse horizontale réelle ;
- la pénalité de fin de dash prédateur ;
- la variation continue d'endurance, appliquée après la pénalité.

L'ordre reproduit celui de `move()` : les timers diminuent d'abord ; la branche dash ou locomotion est exécutée ; les limites et la vitesse sont calculées ; la pénalité éventuelle est appliquée ; la variation continue d'endurance intervient en dernier. La décision de course est calculée même pendant un dash, comme dans le prototype.

L'initialisation d'une action reste une commande distincte, exécutée avant cette mise à jour : le prototype appelle `act()` avant `move()`. L'orchestrateur ne choisit pas le côté aléatoire d'une esquive, ne gère pas le cri, ne modifie pas la faim qui augmente avec le temps, et n'affiche aucun message. Il retourne un indicateur pour que le Client affiche « Attaque ratée. ».

Cette orchestration est pure et non intégrée au prototype. Elle ne constitue pas encore le pas complet de simulation de la partie : la faim temporelle et le chronomètre restent hors de son périmètre. Les conditions de victoire sont désormais isolées séparément.

## 4.2 Évaluation des conditions de victoire extraite

Le module `src/core/game/evaluate-victory.ts` reproduit les quatre conditions observées dans `update()`, dans leur ordre historique :

1. capture du prédateur : distance horizontale strictement inférieure à 2 si le prédateur est en dash, sinon strictement inférieure à 1,1 ; différence verticale strictement inférieure à 1,8 ; la proie ne doit pas être en dash ;
2. refuge : distance horizontale de la proie strictement inférieure à 3 ;
3. temps restant inférieur ou égal à zéro ;
4. faim du prédateur supérieure ou égale à 100.

La première condition vraie retourne un résultat typé (`winner` et `reason`). Si aucune condition n'est satisfaite, la fonction retourne `null`.

Le module ne fait progresser ni le chronomètre ni la faim, ne marque pas la partie comme terminée et ne déclenche aucune transition ou présentation. Ces responsabilités restent à l'appelant. Le calcul est pur et s'appuie sur la distance horizontale XZ déjà extraite.

Les tests caractérisent les seuils stricts, la protection de la proie pendant son dash, la portée de capture augmentée pendant le dash du prédateur et les priorités lorsque plusieurs conditions sont vraies simultanément. Cette extraction est non intégrée au prototype.


### Signal manuel de flair et progression des timers

La touche F applique directement `G.flair = 3`, consomme l'entrée clavier et déclenche un son côté Client. Le cri applique une règle différente : `G.flair = Math.max(G.flair, 2)`. Il ne faut donc pas fusionner les deux commandes dans une même règle d'activation.

Le signal a deux effets observés côté Client tant que `G.flair > 0` :
- les marqueurs de piste olfactive sont rendus à leur hauteur visible ;
- l'indicateur directionnel « Flair » est activé. Sa fiabilité dépend de l'orientation du vent ; il peut signaler une odeur nette ou une direction incertaine.

Le module `src/core/game/advance-match-timers.ts` isole la progression commune des trois valeurs temporelles effectuée dans `update(dt)` :
- temps restant : `temps - dt`, sans plancher à zéro ;
- faim du prédateur : `faim + dt * 0,5`, sans plafond à 100 ;
- durée du flair : `max(0, flair - dt)`.

Cette fonction ne déclenche pas la touche F, ne traite pas le cri et n'évalue pas la victoire. Elle reproduit uniquement la progression des valeurs après les commandes et les déplacements de la frame, comme dans le prototype. L'ordre est important : un flair activé par F ou par le cri avant cette progression est déjà diminué pendant la même frame.

Le module est pur, couvert par des tests de caractérisation et non intégré au prototype. Le rendu de la piste, l'indicateur directionnel et le son restent côté Client.


### Orchestration d'une frame complète

Le module `src/core/game/advance-match-frame.ts` relie les extractions précédentes pour reproduire l'ordre logique observé dans `update(dt)` :

1. appliquer les effets du cri demandé par le joueur ; si F est également demandé, fixer ensuite le flair à exactement 3 secondes ;
2. avancer le joueur avec son action éventuelle, puis son déplacement ;
3. décider et avancer l'IA en lui transmettant l'état du joueur **après** son déplacement ;
4. faire progresser le temps, la faim et le flair ;
5. évaluer les conditions de victoire avec les valeurs et positions mises à jour.

Le module accepte le joueur dans l'un ou l'autre camp. Il vérifie que les deux définitions représentent des rôles opposés et refuse un delta nul ou négatif, car le calcul de vitesse par frame nécessite un delta strictement positif.


Dans le prototype, `act()` est appelé juste avant `cry()`. Dans cet orchestrateur, les effets du cri sont préparés avant l'appel à `advanceAnimalFrame()`, qui initialise l'action et avance ensuite le joueur. Cet ordre interne est équivalent pour les règles actuelles : l'action modifie endurance, cooldown d'action et dash ; le cri modifie cooldown de cri, mémoire adverse, gel et flair. Ces champs ne se recouvrent pas et aucune des deux opérations ne lit les champs modifiés par l'autre. Si une future capacité crée une dépendance entre ces effets, il faudra séparer explicitement la préparation de l'action de son avancement.

Le résultat retourne les deux états, les timers, les actions initialisées, l'émission effective du cri, l'activation du flair manuel, les pénalités de dash prédateur et le résultat éventuel de victoire. Les sons, messages, animations, entrées clavier et transitions de partie restent à l'extérieur.

La source aléatoire de l'IA reste injectée. L'orchestrateur ne possède pas la boucle de temps, ne choisit pas le pas fixe, ne gère pas la pause et ne crée pas l'état initial. Cette fonction est pure du point de vue des dépendances externes, testée et non intégrée au prototype.

## 5. Attaque et esquive : act()

Règles observées dans le prototype :

### Conditions et coût communs

- si `a.cd` est truthy ou si `a.st < 15`, l'action est refusée sans modification ;
- sinon, le cooldown devient 1,5 seconde ;
- l'endurance diminue de 15.

Le seuil est inclusif : une endurance exactement égale à 15 permet l'action.

### Initialisation selon le camp

| Cas | Durée | Vélocité |
|---|---:|---|
| Prédateur volant | 1,1 s | `vx = dx × 30`, `vy = min(dy, -0,25) × 30`, `vz = dz × 30` |
| Prédateur terrestre | 0,45 s | Direction XZ normalisée, vitesse 21 |
| Proie | 0,25 s | Esquive selon l'orientation, côté choisi aléatoirement, vitesse 15 |

Pour le prédateur terrestre, la longueur horizontale utilisée pour normaliser vaut `hypot(dx, dz) || 1`. Une direction horizontale nulle produit donc une vélocité nulle, sans division par zéro.

Pour la proie, avec `s ∈ {-1, 1}` :

- `vx = (sin(a) × 0,5 - cos(a) × s) × 15` ;
- `vz = (cos(a) × 0,5 + sin(a) × s) × 15`.

Le tirage `R() < 0.5` qui choisit `s` est une dépendance aléatoire du prototype. Dans le Core, le côté doit être fourni explicitement afin que le calcul soit déterministe et testable.

### Extraction de l'initialisation

Le module `src/core/movement/initialize-action.ts` calcule le résultat de l'action sans modifier l'animal. Il distingue les conditions communes, le dash du prédateur volant, le dash du prédateur terrestre et l'esquive de la proie.

Le résultat contient les nouvelles valeurs d'endurance et de cooldown ainsi que la durée et les composantes de vélocité à appliquer. La composante verticale n'est fournie que pour le dash du prédateur volant : les autres branches de `act()` ne modifient pas `vy`.

Le module ne choisit pas le côté aléatoire, ne joue aucun son et ne modifie aucun état. L'appelant reste responsable de l'application du résultat et des effets audio du Client. Cette extraction est pure, testée et non intégrée au prototype.

### Application du résultat à l'état de simulation

Le module `src/core/movement/apply-action-to-state.ts` applique le résultat initialisé à un état d'animal : endurance, cooldown d'action, durée restante du dash et vélocités. Il retourne un nouvel objet et préserve toutes les autres propriétés de l'animal.

La vélocité verticale est remplacée uniquement pour le dash du prédateur volant. Les branches terrestre et proie ne modifient pas `vy` dans le prototype ; la valeur déjà présente est donc conservée. Le module ne fait pas progresser le dash et n'applique ni son ni effet visuel. Il est pur, testé et non intégré au prototype.

### Orchestration d'une frame avec action

Le module `src/core/movement/advance-animal-frame.ts` relie l'initialisation et l'application d'une action à l'orchestration du déplacement. Il reçoit une demande explicite d'attaque prédateur ou d'esquive proie, vérifie que le type de demande correspond au rôle de l'espèce, puis utilise l'endurance et le cooldown de l'état courant pour appeler `initializeAction()`.

Si l'action est acceptée, `applyActionToState()` produit l'état modifié. Cet état est ensuite transmis à `advanceAnimalMovement()` pour la même frame. Le cooldown nouvellement fixé à 1,5 seconde est donc décrémenté pendant cette frame, et le dash nouvellement initialisé progresse immédiatement. Une action refusée n'applique aucun coût ; le déplacement normal de la frame continue.

Pour une proie, le côté de l'esquive reste fourni explicitement par l'appelant ; l'angle vient de l'état courant de l'animal. Pour un prédateur volant, la direction 3D est fournie par l'appelant. Le hasard, l'audio et les effets visuels restent hors du Core.

Cette orchestration couvre uniquement une action demandée et une mise à jour de déplacement. Elle ne décide pas quand l'IA doit attaquer ou esquiver : cette décision appartient à une future extraction de `think()`.

## 6. Cri : cry()

Règles rapportées :
- cooldown du cri : 8 secondes ;
- déclenche un son ;
- met à jour G.flair avec une durée/valeur maximale de 2 ;
- communique à l'adversaire une position connue {x, z, age: 0} ;
- si l'animal est une lionne et que la distance est inférieure à 14, la cible est gelée pendant 0,8 seconde ;
- un cri de l'IA peut afficher un message.

La touche F active aussi un signal/flair pour 3 secondes et joue un son, selon le cycle d'entrée décrit dans l'audit. Ne pas confondre cette durée avec celle de cry().

À clarifier pendant l'extraction : known relève de la mémoire/perception Core ; signal visuel, son et message relèvent du Client ; gel de cible est une règle Core.

### Extraction des effets gameplay du cri

Le module `src/core/game/apply-cry.ts` applique les effets logiques de `cry()` sous forme d'une transformation immuable :

- si le cooldown du cri est non nul, aucun effet n'est appliqué ;
- sinon, le cooldown passe à 8 secondes ;
- le signal global de flair est porté à au moins 2 secondes, sans raccourcir une durée déjà supérieure ;
- la mémoire de cible de l'adversaire est remplacée par la position X/Z de l'animal qui crie, avec un âge de zéro ;
- si l'espèce est la lionne et que la distance horizontale à l'adversaire est strictement inférieure à 14, son gel passe à 0,8 seconde.

Le résultat indique si le cri a effectivement été émis. Le son (fréquence et enveloppe), ainsi que le message conditionnel affiché lorsque l'animal est l'IA, restent des responsabilités Client. Le signal déclenché par la touche F est une autre commande et n'est pas inclus ici.

Le cooldown et le gel nouvellement appliqués sont ensuite décrémentés par le déplacement de leur animal dans la même frame, conformément à l'ordre historique de `update()`. L'extraction est pure, testée et non intégrée au prototype.

### Cooldown du cri

Le champ historique `cc` est le cooldown de `cry()` : `cry()` le refuse s'il est non nul puis le fixe à 8 secondes. `move()` le décrémente à chaque frame avec `max(0, cc - dt)`. Il ne s'agit pas d'un cooldown d'attaque. Le Core de déplacement doit donc le faire progresser même si l'action de cri est déclenchée ailleurs.

## 7. IA : think()

### Prédateur

- actualise la mémoire de cible si senses() détecte l'adversaire ;
- conserve une position connue avec un âge ;
- poursuit la dernière position connue ou un point près du refuge ;
- court si la cible est suffisamment proche (seuil rapporté : 28 au sol, 60 en vol) et si endurance suffisante ;
- peut oublier une position connue lorsque l'animal revient près du point mémorisé et que l'âge dépasse 1 seconde ;
- peut attaquer si détection récente, endurance > 35, distance < 9 au sol ou < 20 en vol, avec probabilité aléatoire.

### Proie

- se dirige vers le refuge ;
- si une position adverse est connue et récente (âge < 2 secondes), fuit dans la direction opposée ;
- court lorsque distance à la menace < 30 et endurance > 8 ;
- peut esquiver si l'adversaire est en dash et à moins de 10 unités.

L'IA appelle ensuite le déplacement. Elle mélange donc décision et exécution dans le prototype.

Les seuils de tentative d'action sont maintenant explicités dans l'extraction de décision. L'ordre des tirages aléatoires doit rester contrôlé par l'appelant ; les tests doivent continuer à caractériser les conditions et l'ordre des décisions avant toute intégration complète.

### Première extraction des décisions de comportement

Le module `src/core/ai/decide-animal-behavior.ts` isole la partie déterministe de `think()` qui choisit la direction de déplacement et décrit les occasions d'action.

- La détection utilise `canDetect()` avec la portée de vue de l'animal, la vitesse et la capacité de vol de la cible, le vent et les zones de dissimulation.
- Une détection remplace la mémoire par la position actuelle avec un âge nul ; l'âge augmente ensuite de `dt` dans cette même frame, comme dans le prototype.
- Le prédateur vise la dernière position connue, ou le point de repli situé à 25 unités derrière le refuge. Sa décision de courir dépend de la distance à l'adversaire réel, du seuil propre au vol et de son endurance.
- La proie normalise d'abord sa direction vers le refuge, puis ajoute la force de fuite si sa mémoire a moins de deux secondes. Le seuil de course reste strictement inférieur à 30 unités et l'endurance doit être supérieure à 8.
- Le nettoyage d'une mémoire de prédateur proche et âgée intervient après le calcul de la cible de cette frame. La décision de déplacement conserve donc le snapshot local de mémoire, même si l'état retourné est vidé.

Les tentatives d'attaque/esquive sont retournées comme des occasions avec le seuil de probabilité historique (`dt * 2` pour le prédateur, `dt * 5` pour la proie). Le module ne tire pas au hasard : l'appelant doit consommer un tirage uniquement lorsqu'une occasion est présente, afin de préserver l'ordre des tirages du prototype. Le côté de l'esquive reste également une décision externe.

Le calcul ne modifie aucun état, n'exécute ni `act()` ni `move()`, et ne connaît pas Three.js. Une garde évite de produire une direction NaN si prédateur et cible terrestre sont exactement confondus ; le prototype ne protégeait pas ce cas dégénéré.

Cette extraction ne couvre pas encore l'intégration complète dans l'IA : elle est pure, testée et non branchée au prototype.

### Orchestration d'une frame IA

Le module `src/core/ai/advance-animal-ai-frame.ts` relie désormais la décision déterministe à l'exécution d'une frame, sans déplacer `think()` en bloc.

Ordre reproduit :
1. calcul de la décision et mise à jour de la mémoire connue ;
2. si une occasion d'action existe, un tirage compare la valeur aléatoire au seuil `dt * 2` (attaque) ou `dt * 5` (esquive) ;
3. pour une esquive réussie au tirage, le cooldown et l'endurance sont vérifiés avant le second tirage qui choisit le côté ;
4. l'action acceptée est transmise à `advanceAnimalFrame()`, qui l'initialise avant le déplacement de la même frame.

Conséquences vérifiées par tests :
- aucun tirage aléatoire lorsqu'aucune occasion d'action n'existe ;
- une seule valeur aléatoire pour une tentative d'attaque, même si l'action est ensuite refusée par son cooldown ou son endurance ;
- une tentative d'esquive consomme d'abord le tirage de probabilité ; le tirage du côté n'a lieu que si le cooldown est nul et l'endurance au moins égale à 15 ;
- l'état de mémoire retourné par la décision est conservé sur l'animal avancé.

La source aléatoire est injectée par l'appelant. Le Core ne dépend donc ni de `Math.random()` ni d'un singleton global, ce qui rend l'ordre des tirages observable et testable. Audio, messages et présentation restent hors de ce module. Cette orchestration est extraite et testée, mais pas encore branchée au prototype.

## 8. Capacités par espèce : description vs code

| Espèce | Description / intention | Comportement spécifique confirmé |
|---|---|---|
| Guépard | Rapide, s'épuise vite | Statistiques de vitesse et drain plus élevés ; pas de compétence distincte identifiée. |
| Gazelle | Esquive en zigzag | Fuite générique de l'IA ; pas de zigzag spécifique identifié. |
| Zèbre | Endurant, guette de loin | Statistiques ; pas de système de guet distinct identifié. |
| Renard | Bond rapide au sol | Pas de bond spécifique identifié. |
| Loup | Traque à l'odeur | Pas de règle olfactive spécifique identifiée. |
| Lynx | Affût / bond éclair | Pas de compétence dédiée identifiée. |
| Cerf | Grand, puissant, endurant | Principalement statistiques et apparence. |
| Lièvre | Démarrage foudroyant | Pas de démarrage spécial identifié. |
| Fennec | Ouïe fine, agile | Pas de règle auditive dédiée identifiée. |
| Aigle royal | Vol et piqué | Vol et attaque aérienne ; mécanisme proche du faucon. |
| Gerboise | Bonds imprévisibles | Animation de saut ; pas de déplacement spécial identifié. |
| Lionne | Cri qui fige à proximité | Gel pendant 0,8 seconde à moins de 14 unités. |
| Faucon | Vol et attaque aérienne | Propriété de vol et dash aérien. |

Conclusion : pas de système générique de capacités animales identifié. Les différences reposent surtout sur les statistiques, avec quelques règles codées en dur (vol, gel de la lionne).

**Proposition :** ne pas créer un framework de compétences maintenant. Reproduire fidèlement les règles existantes d'abord. Toute nouvelle capacité doit être une fonctionnalité séparée, avec spécification et tests.

## 9. Conditions de victoire

Les conditions sont évaluées dans l'ordre suivant. La première condition vraie l'emporte.

| Priorité | Condition rapportée | Résultat |
|---:|---|---|
| 1 | Distance prédateur-proie < (2 si prédateur en dash, sinon 1,1), différence verticale absolue < 1,8 et proie non en dash | Prédateur gagne |
| 2 | Proie à moins de 3 unités du refuge | Proie gagne |
| 3 | Temps restant <= 0 | Proie gagne |
| 4 | Faim du prédateur >= 100 | Proie gagne |

Paramètres :
- temps initial : 90 secondes ;
- faim initiale : 15 ;
- faim augmente de 0,5 par seconde ;
- une attaque ratée du prédateur ajoute 14 ;
- dash de la proie empêche la capture tant qu'il est actif.

La faim n'est pas un système alimentaire général dans le code audité : c'est une jauge de pression qui monte avec le temps et augmente après certaines attaques ratées.

G.min est une statistique de résultat, pas une condition de victoire.

## 10. Tests de caractérisation

### Perception
- cible lente dans une zone : portée de vue × 0,25 ;
- cible volante dans une zone : pas cachée ;
- cible vitesse > 7 et distance < 30 : détection mouvement ;
- seuils stricts exactement 7, 30, 45 ;
- vent favorable et défavorable ;
- distance nulle et données invalides.

### Mouvement et endurance
- bornes x/z ;
- course autorisée uniquement si direction non nulle et endurance > 1 ;
- drain dr pendant course ;
- récupération 6 en mouvement et 14 à l'arrêt ;
- limite [0,100] ;
- réduction de vitesse sous 5 ;
- altitude initiale du volant ;
- retour à l'altitude de vol ;
- fin du dash aérien au sol ;
- attaque ratée : faim +14 et endurance -18.

### Fin de dash et pénalité

Dans `move()`, lorsqu'un dash se termine, le prototype applique la pénalité si l'animal est un prédateur. Cela vaut aussi bien pour l'expiration de la durée que pour la fin au sol d'un prédateur volant. Ce comportement historique ne signifie donc pas uniquement « collision ratée ».

La pénalité est appliquée avant la variation continue d'endurance de la même frame :
- faim : `+14`, sans plafonnement dans cette fonction ;
- endurance : `max(0, endurance - 18)` ;
- message « Attaque ratée. » : présentation Client.

Le résultat de `advanceDash()` expose maintenant `shouldApplyPredatorDashPenalty`, nom qui décrit précisément cette condition. `applyDashEndPenalty()` applique les deux changements d'état de façon pure ; l'appelant doit ensuite effectuer la mise à jour continue d'endurance. Aucun message ni son n'est produit par le Core.

### Actions
- action refusée avec cooldown ;
- action refusée si endurance < 15 ;
- coût 15 ;
- cooldown 1,5 ;
- refus avec cooldown actif ou endurance < 15 ;
- acceptation à endurance exactement 15 et coût de 15 ;
- cooldown de 1,5 seconde ;
- paramètres du dash prédateur au sol et en vol ;
- paramètres des deux côtés d'esquive de la proie ;
- direction terrestre nulle sans division par zéro ;
- cri cooldown 8 ;
- mémoire de position connue ;
- lionne à moins de 14 : gel 0,8 ;
- autre espèce : aucun gel ;
- signal F : durée 3.

### IA
- prédateur détecte et poursuit ;
- prédateur poursuit une position mémorisée ;
- oubli selon conditions temporelles et spatiales ;
- fuite de la proie ;
- course à distance < 30 ;
- esquive si adversaire dash à moins de 10 ;
- probabilités d'attaque déterministes via hasard contrôlé.

### Victoire
- capture terrestre ;
- capture aérienne et différence de hauteur ;
- proie en dash protégée ;
- refuge à moins de 3 ;
- temps à zéro ;
- faim à 100 ;
- priorité capture > refuge > temps > faim ;
- aucun tick après fin.

## 11. Règle de migration

Chaque test doit être associé à un comportement du prototype, pas à une conception nouvelle. Si un comportement semble étrange, le documenter comme comportement historique et décider séparément s'il doit être corrigé. Ne pas « améliorer » silencieusement les règles pendant une extraction.


## 1.4 Statistiques d'espèces relevées dans le code

Valeurs relues dans le catalogue du fichier prototype.html identifié dans cet audit. Les champs non redéfinis dans un objet d'espèce sont hérités de la définition de base de son biome. eye est conservé ici pour tracer la valeur historique, mais il est classé côté présentation/caméra et ne doit pas migrer automatiquement dans le Core.

| Biome | Camp | Espèce | v marche | s sprint | dr drain | see vue | eye caméra | Vol |
|---|---|---|---:|---:|---:|---:|---:|---|
| Savane | Prédateur | Lionne | 4 | 17 | 22 | 45 | 1,35 | Non |
| Savane | Prédateur | Guépard | 4 | 21 | 34 | 45 (hérité) | 1,2 | Non |
| Savane | Proie | Gazelle | 5 | 15 | 8 | 40 | 1,65 | Non |
| Savane | Proie | Zèbre | 5 (hérité) | 14 | 6 | 46 | 1,65 (hérité) | Non |
| Prairie | Prédateur | Faucon | 12 | 19 | 12 | 90 | 0,3 | Oui |
| Prairie | Prédateur | Renard | 5 | 15 | 14 | 42 | 0,8 | Non |
| Prairie | Proie | Lapin | 4 | 13 | 14 | 35 | 0,55 | Non |
| Forêt | Prédateur | Loup | 5 | 15 | 9 | 48 | 1,3 | Non |
| Forêt | Prédateur | Lynx | 4 | 18 | 24 | 50 | 1,1 | Non |
| Forêt | Proie | Cerf | 5 | 14 | 8 | 42 | 2 | Non |
| Forêt | Proie | Lièvre | 5 | 16 | 13 | 38 | 0,7 | Non |
| Désert | Prédateur | Fennec | 5 | 14 | 11 | 55 | 0,65 | Non |
| Désert | Prédateur | Aigle royal | 12 | 20 | 14 | 95 | 0,4 | Oui |
| Désert | Proie | Gerboise | 5 | 15 | 12 | 36 | 0,45 | Non |

Remarques de lecture :
- La définition de base de la savane donne lionne v=4, s=17, dr=22, see=45, eye=1,35 ; gazelle v=5, s=15, dr=8, see=40, eye=1,65.
- La définition de base de la prairie donne faucon v=12, s=19, dr=12, see=90, eye=0,3, fly=1 ; lapin v=4, s=13, dr=14, see=35, eye=0,55.
- Le guépard redéfinit s, dr et eye, mais hérite des autres statistiques de la lionne.
- Le zèbre redéfinit s, dr et see, mais hérite des autres statistiques de la gazelle.
- Les espèces forêt/désert sont ajoutées par des objets dédiés dans le catalogue.
- Les correspondances de modèle V et les palettes LOOK sont des données de présentation, pas des statistiques Core.
- Les descriptions textuelles du catalogue restent des descriptions marketing/design ; elles ne prouvent pas qu'une capacité dédiée existe.


## 1.5 Paramètres visuels des biomes relevés

Ces valeurs sont dans D et concernent la présentation du monde. Elles ne doivent pas être importées dans le Game Core comme des règles de gameplay. Les zones de végétation retournées par world() constituent en revanche une donnée utile au camouflage.

| Biome | Index | Ciel | Sol | Herbe | Facteur tall | Autres paramètres relevés |
|---|---:|---|---|---|---:|---|
| Savane | 0 | 0xE8B980 | 0xB59A55 | 0xC4A64A | 1,15 | biome initial, végétation haute |
| Prairie | 1 | 0x9CC4E4 | 0x5F8A3D | 0x7FAA45 | 0,65 | biome initial |
| Forêt | 2 | 0x9FB3B0 | 0x3F4A2A | 0x4F7038 | 0,9 | hill = 0x2C4438 |
| Désert | 3 | 0xF2CF9A | 0xD9AE6A | 0xB89A55 | 0,55 | hill = 0xC98F55 |

La fonction world() construit aussi l'éclairage, le sol, les patches de dissimulation, des instances d'herbe et des éléments de décor. Les biomes forêt et désert ajoutent des éléments de décor distincts. Ces éléments visuels doivent rester côté Client ; seules les zones de dissimulation et autres données nécessaires aux règles doivent être transmises au Core sous forme de données simples.
