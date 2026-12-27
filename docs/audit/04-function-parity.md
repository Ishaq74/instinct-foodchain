> **Portée et statut (27 décembre 2026) :** ce document est une matrice de comparaison prototype / applicatione. Les constats « absent » ou « à migrer » décrivent l'état au moment de leur rédaction et ne doivent pas être lus comme l'état actuel sans revalidation. Le applicatione dispose maintenant de quatre biomes, de quatorze modèles d'espèces, du cycle Application, des contrôles, de l'interface et des effets décrits dans [l'état courant](../project-status.md). Les validations visuelles comparatives restent à faire ; ne pas assimiler présence du code et parité visuelle confirmée.

> Le prototype historique observé lors de cet audit est désormais conservé sous `prototype.html`. Les références à son ancien nom sont historiques.


# Audit 04 — Parité fonctionnelle prototype / application migrée

## 0. Périmètre et niveau de preuve

- Dépôt : `ishaq74/instinct-foodchain`
- Branche examinée : `main`
- Commit de référence du code : `f33676299e38e8c7c430b86058663d0ce04ab8fc`
- Prototype : `prototype.html`, blob SHA `08bebf2faf2556c2c24867fced77dbd74273d8ff`
- Entrée de l'application migrée : `index.html` → `src/client/application.ts`
- Nature : audit statique des sources et tests présents à ce commit. Avant le lot « renard / hauteur des yeux / discrétion », le développeur avait rapporté TypeScript, tests unitaires, E2E et build verts sur `ae32fb7fcd2313fe78177ede23897bea32c00c00`. Les commits `b8f459b` à `211f76c` ajoutent le lot décrit en section 0.2 ; **ce lot n'a pas encore été exécuté localement**. Ne pas confondre la validation du parent avec la validation de ce nouveau code.

Ce document distingue :
- **Équivalent** : la règle historique est reproduite dans le Core, dans le périmètre examiné.
- **Partiel** : la règle existe, mais le raccordement, les variantes ou la présentation restent incomplets.
- **Absent** : aucun équivalent fonctionnel complet n'a été identifié dans l'application migrée.
- **À valider** : la lecture statique ne suffit pas à conclure sur le comportement réel.

Ce document complète les audits 01 à 03. Il ne remplace pas leurs descriptions détaillées des règles.

## 0.1 État de référence vérifié dans les sources au commit `1d6b9ba648d5cd5f4c9ae88e2a8a8e6169cb7e1c`

Cette section fait foi lorsqu'une ancienne phrase de ce document ou d'un autre document du dépôt contredit l'état décrit ici. Les constats ci-dessous proviennent d'une lecture directe de `prototype.html`, `index.html`, `src/client/application.ts`, des données Core, des modèles et de `vite.config.mts`. Ils ne sont pas déduits du README ni des anciens audits.

| Sujet historique vérifié dans `prototype.html` | État du applicatione au commit audité | Preuve / travail restant | Statut |
|---|---|---|---|
| Roster de prairie : le prototype propose le renard comme prédateur jouable. | L’exclusion du renard a été retirée ; le catalogue Core, le modèle Client et les listes de sélection le rendent disponibles en joueur comme en IA. | E2E vérifié localement pour les deux rôles et le démarrage d’un match avec le renard joueur. | **Implémenté — tests verts localement** |
| Hauteur de caméra propre à l'espèce : le prototype stocke `eye` dans chaque définition et l'utilise comme hauteur des yeux. | `src/client/animals/animal-presentation.ts` définit `eyeHeight` pour les 14 espèces ; `renderMatch()` l'utilise pour la caméra subjective et la cible de troisième personne. | Valeurs historiques conservées pour les sept espèces du prototype ; les espèces ajoutées reçoivent des valeurs de présentation Client adaptées à leurs modèles. L'E2E du renard à 0,8 m est vert localement. | **Implémenté — tests verts localement** |
| Caractéristique « Discrétion » : le prototype calcule `2.6 / s.eye` et l'affiche avec vitesse, endurance et perception. | La fiche affiche désormais la quatrième note via `getAnimalStealthRating()`, alimentée par la même donnée `eyeHeight` que la caméra. La formule historique, l'arrondi et le bornage 1–5 sont conservés. | Test unitaire sur les 14 espèces et E2E du renard (3/5) verts localement. | **Implémenté — tests verts localement** |
| Aperçu 3D du menu (scène uniquement) : le prototype place deux modèles dans le décor du biome, avec caméra orbitale et battement d'ailes. | Le applicatione reprend les positions, rotations, hauteur de vol, caméra orbitale et amplitude d'ailes historiques. | Les E2E vérifient ces paramètres de scène. Cela ne valide ni la composition graphique ni les contrôles du menu. | **Scène d'aperçu migrée — comparaison visuelle restante** |
| Interface du menu principal : écran plein format, titre, choix des quatre biomes, deux camps, sélections animales, fiche de caractéristiques, bouton de lancement et rappel des commandes. | `index.html` reprend cette composition en deux panneaux Joueur / IA, avec icônes distinctives, boutons d’espèces, comparaison des statistiques des deux animaux (vitesse, endurance, perception, discrétion), changement de camp, résumé du duel et panneau Options séparé. Les contrôles natifs de sélection restent la source d’état existante pour conserver persistance, compatibilité et démarrage. | Les tests E2E couvrent la sélection des deux animaux, les quatre statistiques IA, le changement de camp, le changement de biome, les options et les sélections persistées. La validation visuelle réelle et le confort sur appareils représentatifs restent à confirmer localement. | **Migré — validation locale requise** |
| Options pendant une partie : le bouton Options du prototype ouvre le panneau complet et met le match en pause. Il contient langue, volume, exposition, ambiance, ombres, qualité, sensibilité, difficulté, mode développeur et remappage clavier. | Le applicatione déplace le conteneur DOM unique des réglages vers la vue Options de la pause ; les gestionnaires et clés de persistance restent partagés. | Le mode développeur est maintenant intégré au même conteneur et peut être activé depuis les options de pause. Le test E2E couvre la suspension, les réglages, le remappage, le retour à la pause et la reprise. | **Migré — options et mode développeur** |
| Mode développeur : le prototype permet de l'activer par F2/F3 ou dans les options et expose FPS, temps d'image, pire frame, draw calls, triangles, géométries, textures, shaders, résolution, mémoire JS si disponible, distance, état IA/endurance et logs. | Le applicatione expose les métriques Three.js et navigateur disponibles, l'état IA via `knownTarget`, la distance/endurance, et un journal borné à neuf entrées. F2/F3 et le réglage partagé activent le panneau ; le mode est persisté. La mémoire JS reste facultative. | Vérifier les mesures en navigateur et les cas d'erreur ; les données non standard ne sont pas requises. | **Implémenté — tests ajoutés** |
| Journal : le prototype conserve les neuf derniers messages et erreurs, et alimente ce journal lors des messages, combats et fins de match. | `recordJournalEntry()` conserve les neuf dernières entrées, avec messages visibles, erreurs `error`/`unhandledrejection`, création de décor, début et fin de match. | Test E2E de la borne, des erreurs et du début de combat. | **Implémenté — tests ajoutés** |
| Vignette de danger : le prototype module l'ombre intérieure de `#vig` selon la distance et le rôle du joueur. | `#danger-vignette` reprend le rayon rouge de 30 m réservé aux proies et le calcul historique du flou ; hors danger, l'ombre est noire et neutre. Le calcul reste entièrement côté Client. | E2E sur la proie en forêt et le prédateur à la même distance ; la savane au-delà de 30 m reste le contrôle du seuil neutre. | **Implémenté — tests ajoutés** |
| Modèles et animations : le prototype utilise `loft()` pour construire des silhouettes organiques interpolées, des couleurs de sommets et des motifs propres aux espèces ; les oiseaux ont des ailes en forme de plumes, les quadrupèdes des membres articulés et des détails faciaux. | Les 14 espèces disposent de constructeurs dédiés ; le contexte partagé gère matériaux et géométries, les builders oiseaux/quadrupèdes construisent leur anatomie, et l'orchestrateur fusionne le statique tout en préservant les pivots de tête et de locomotion. Les modèles comptent 6 meshes par quadrupède et 4 par oiseau. | Tests unitaires sur les 14 espèces, détails distinctifs, couleurs de sommets, pivots, animations, bornes géométriques et budget inférieur à 20 000 sommets par modèle. Le mode développeur expose désormais meshes/sommets animaux en plus des appels de rendu, triangles, FPS et mémoire JS si disponible. La comparaison visuelle navigateur avec le prototype reste à réaliser. | **Optimisation structurelle intégrée — validation visuelle et mesure terrain restantes** |
| Point d'entrée de production : `index.html` charge `src/client/application.ts` et sert l'application migrée à `/`. `prototype.html` conserve le prototype historique. Vite construit les deux pages (`main: index.html`, `prototype: prototype.html`). | Playwright démarre maintenant sur `/` et possède un parcours dédié pour vérifier `/prototype.html`. | Le basculement des fichiers et des références est réalisé. Les résultats des suites après ce changement doivent encore être confirmés localement ; la parité visuelle complète reste un contrôle distinct. | **Basculement réalisé — validation locale requise** |

### Portée des tests et limites de preuve

- Les tests existants valident les contrats déjà migrés et les parcours du applicatione ; ils ne prouvent pas les écarts listés ci-dessus.
- La suite E2E couvre désormais le choix du renard, la note de discrétion, les réglages depuis la pause, le mode développeur, le journal borné et la vignette. Les résultats d'exécution de ce nouveau lot restent à confirmer localement.
- La comparaison des modèles, du cadrage du menu, des quatre biomes et des animations reste un contrôle visuel à réaliser dans un navigateur. Un test unitaire de géométrie ne remplace pas cette comparaison.
- L'écoute audio sur appareil réel et la validation tactile sur matériel réel restent distinctes des tests Playwright.
- Les fonctionnalités du README (multijoueur, matchmaking, salons privés, progression ou compétences générales) ne sont pas ajoutées à cette matrice comme des fonctions historiques : elles ne sont pas démontrées dans le prototype examiné.

### Ordre de travail déduit des écarts vérifiés

1. **Roster et données de présentation par espèce** : rétablir le renard ; ajouter la hauteur des yeux et la note de discrétion ; couvrir les sélections et la caméra.
2. **Menu et options en partie** : les options depuis la pause sont migrées et validées ; la comparaison du cadrage de la prévisualisation reste à faire.
3. **Retours historiques en jeu** : vignette de danger, journal et mode développeur/diagnostics — implémentés dans le lot C, tests locaux à valider.
4. **Parité visuelle** : comparer systématiquement les 14 espèces (la géométrie détaillée est maintenant réintégrée, mais reste à contrôler en capture), les quatre biomes, les animations, les caméras, les effets et les écrans.
5. **Validation après basculement** : le point d'entrée est déjà `index.html` et le prototype est conservé dans `prototype.html`. Fermer les écarts de parité et les régressions avant le découpage de l'orchestrateur.

Le code applicatif du lot C est publié ; cette section documente son périmètre et les vérifications ajoutées.

### 0.2 Lot A — renard, hauteur des yeux et discrétion

Commits de code : `b8f459b` (données de présentation), `7dc1afa` (tests unitaires), `0083a99` (raccordement Client), `36c5ff9` (fiche HTML), `211f76c` puis `9a0dee2` (scénario E2E renard joueur/IA explicite).

- `src/client/animals/animal-presentation.ts` est l'unique table de présentation des hauteurs d'yeux ; ces valeurs ne sont pas ajoutées aux définitions de gameplay Core.
- Les sept valeurs historiques lisibles dans le prototype sont conservées : lionne 1,35 ; guépard 1,2 ; gazelle 1,65 ; zèbre 1,65 ; faucon 0,3 ; renard 0,8 ; lapin 0,55. Les sept espèces ajoutées lors de la migration ont des valeurs Client explicites, calibrées selon leurs modèles ; elles restent à vérifier visuellement.
- Le renard est de nouveau proposé comme prédateur de prairie, aussi bien dans la sélection du joueur que dans celle de l'IA.
- La caméra utilise désormais la hauteur propre à l'espèce ; `data-camera-eye-height` rend la valeur observable dans les tests navigateur.
- La fiche présente « Discrétion », calculée par `round(2.6 / eyeHeight)`, bornée de 1 à 5 comme les autres notes.
- Tests ajoutés : couverture des 14 entrées et de la formule, puis scénario E2E renard joueur/IA, fiche et hauteur caméra. Le développeur a confirmé localement que l'ensemble de la suite était vert.

### 0.3 Lot B — options accessibles depuis la pause

Le applicatione réutilise un seul conteneur de réglages. À l’ouverture des options, il est déplacé dans la vue Options de la pause ; au retour, il est replacé à son emplacement d’origine dans le menu. Les champs ne sont donc ni dupliqués ni réinitialisés, et leurs gestionnaires continuent d’appliquer les réglages et d’écrire dans les mêmes clés de persistance.

La pause reste active pendant l’affichage des options. Échap ferme d’abord les options et revient à la pause ; un second Échap depuis la pause reprend la partie. Les contrôles tactiles restent relâchés tant que l’état Application est paused. Le mode développeur historique n’est pas inclus dans ce lot.

### 0.4 Lot C — mode développeur, journal et vignette de danger

Le mode développeur est activable par F2/F3 et par le sélecteur des réglages partagés. Son état est persisté dans `instinct.client.developer-mode`. L'overlay met à jour toutes les 500 ms les FPS, le temps moyen et maximal d'image, les appels de rendu, triangles, géométries, textures, shaders et le ratio de rendu. La mémoire JavaScript est affichée uniquement lorsque le navigateur expose `performance.memory`. Les données de match utilisent la distance, `knownTarget` et l'endurance IA déjà présentes dans le modèle de simulation ; aucune règle Core n'est ajoutée.

Le journal garde les neuf dernières entrées et reçoit les messages affichés, les erreurs globales et rejets non gérés, les temps de création de décor et les transitions de début/fin de match. La vignette applique le calcul historique à 30 m, rouge seulement pour une proie en danger, noire sinon. Elle ne modifie ni `canDetect()` ni le gameplay.

Les tests E2E couvrent F2/F3, la persistance du réglage, la limite de neuf entrées, les erreurs, et la vignette selon le rôle et la distance. Les performances affichées restent des mesures navigateur dépendantes du matériel, non des seuils de qualité universels.

## 1. Architecture réellement branchée

Le nouveau applicatione n'est pas une simple scène Three.js isolée. Sa chaîne de simulation utilise déjà les modules Core :

```text
index.html
  └─ src/client/application.ts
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

**Conclusion :** le Core est branché au applicatione navigateur. Les mentions des audits ou de `docs/project-status.md` qui décrivent encore toutes ces extractions comme « non intégrées » sont devenues obsolètes. Elles doivent être corrigées dans une mise à jour documentaire distincte.

Le prototype `prototype.html` reste indépendant et inchangé ; l'application migrée le remplace désormais comme entrée principale. Le Client possède maintenant un service audio isolé, sans dépendance ajoutée et sans appel depuis le Core.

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
| `update()` | `advance-match-frame.ts`, Application, `application.ts`, `client/audio/create-match-audio.ts` | Partiel | Simulation branchée ; flair directionnel et audio de proximité/course/ambiance migrés. Le HUD signale via `canDetect()` si l'IA détecte actuellement le joueur et reprend le retour directionnel historique : flèche vers le prédateur, alerte de danger pour une proie proche, indication de confiance de l'odeur et distance qualitative. Le balancement vertical de la caméra reprend la phase de locomotion historique (facteur 2,5 pour le lapin, 1,4 pour les autres animaux terrestres, amplitude plafonnée à 0,09) ; les animaux volants n'ont pas de balancement. La secousse verticale reprend le prototype : pendant un déplacement terrestre au-dessus de 7 m/s, chaque frame a une probabilité `dt * 9` de déclencher une impulsion de 0,06 ; elle est ensuite amortie par un facteur 0,85 par frame et appliquée avec un décalage aléatoire uniforme entre -1 et 1. En pause, elle ne continue pas à osciller. Le cadrage de caméra reprend maintenant les formules du prototype : vue subjective décalée de 1,1 m le long du vecteur de visée (0,4 m pour le lapin), vue troisième personne décalée de 6 m le long du vecteur de visée pour un animal au sol ou de 5 m pour un animal volant, puis relevée de 1,2 m (avec plancher à 0,4 m). Après la cinématique d’introduction, l’inclinaison initiale reprend aussi la règle historique : 0 pour un animal terrestre et -0,45 radian pour un animal volant. Les tests unitaires couvrent les variantes de pose et un E2E vérifie les deux inclinaisons initiales. La secousse reprend désormais le déclenchement probabiliste, l’amortissement par frame et le décalage aléatoire du prototype ; le contrôle visuel en navigateur reste nécessaire. |
| conditions de fin dans `update()` | `evaluate-victory.ts` | Équivalent | Quatre conditions et priorité historique. |
| progression des timers | `advance-match-timers.ts` | Équivalent | Temps, faim et flair. |
| `start()` | `create-match-state.ts`, `create-match.ts`, `startMatch()` | Partiel | État Core et cycle de vie présents ; les deux X de départ et le X du refuge sont tirés indépendamment dans les plages historiques. Les deux animaux commencent avec un angle nul, comme dans le prototype, quel que soit le rôle du joueur ; les quatre scénarios et les tests Core/E2E vérifient cette orientation. Savane et prairie tirent aussi le vent dans [0, 7], génèrent les 30 zones de camouflage du prototype et conservent les positions Z historiques (prédateur -45, proie 0), puis reconstruisent leur scène avec le même scénario transmis au Core. |
| `end()` | `match-lifecycle.ts`, `application.ts:returnToMenuScreen()`, `client/audio/create-match-audio.ts` | Équivalent | Comme le prototype, la fin de partie affiche immédiatement le menu avec le résultat (vainqueur, motif et statistiques) ; le Client libère les modèles et la scène de match sans délai. Le journal reçoit également la fin du match et le son de victoire/défaite continue pendant le retour au menu. La composition visuelle du résumé reste propre au applicatione. |
| `world()` | `src/client/biomes/{savanna,prairie,forest,desert}/` | Migré | Les quatre scènes sont raccordées au sélecteur et au cycle de partie. Savane et prairie reprennent le monde historique : sol 600×600, 30 zones de camouflage générées à chaque partie, 9 000 brins d’herbe (6 500 dans les zones, 2 500 en terrain ouvert) et 45 arbres. La scène est reconstruite avec le même scénario transmis au Core. Forêt et désert ont leurs scènes et zones propres, sans réutiliser artificiellement le décor historique. Les ressources de l’ancienne scène sont libérées au changement de biome et à chaque reconstruction de partie. |
| `decor()`, `instance()`, `scatter()` | Modules propres à chaque dossier de biome | Migré — comparaison visuelle à valider | Savane, prairie, forêt et désert séparent leurs couches de végétation et de décor en modules dédiés, avec un assembleur propre au biome. Prairie : herbes, rochers, arbres, haies, fleurs et points de paysage ; forêt : arbres/canopées, sous-bois/fougères et détails du sol ; désert : rochers, broussailles et cactus ; savane : herbes, rochers, arbres et rochers lointains. Les quatre biomes ont leurs paramètres propres et ne partagent à la racine que les mécanismes réellement communs : vent, atmosphère, hasard visuel, construction générique des lots instanciés, contrat de scénario et construction du match. Les herbes historiques sont animées par le shader de vent ; les quatre atmosphères utilisent une seule implémentation commune. |
| `model()`, `bird()`, `loft()` | `client/animals/shared/create-animal-model.ts` | Partiel | Les 14 espèces ont leur dossier de présentation. Le statique est fusionné par couleurs de sommets en un mesh ; les pattes et ailes restent des pivots animés. La palette de matériaux est partagée et la géométrie moins dense. La comparaison de captures reste nécessaire pour confirmer le rendu à l'écran. |
| `preview()` | `updateMenuPreview()` et fiche Client de l’espèce sélectionnée dans `src/client/application.ts` | Partiel | Le menu affiche les deux modèles 3D sélectionnés et une fiche de l’animal joueur avec description historique et notes vitesse/endurance/perception calculées selon les formules du prototype à partir du catalogue Core. Les changements de rôle, d’espèce, de biome et de langue actualisent la fiche et les modèles. Le cadrage reste à comparer au prototype historique. |
| sélection `arena/pick/foe` | Sélection du biome, du camp et des espèces dans `index.html` / `application.ts` | Partiel | Le menu propose les quatre biomes et permet de contrôler soit la proie, soit le prédateur ; l'IA contrôle le rôle opposé. La prévisualisation 3D des deux espèces sélectionnées est maintenant présente dans le menu, sur la scène du biome actif. |
| `panel()`, `apply()`, `save()`, `trans()`, `setLang()` | Options Client partielles | Partiel | Volume, sensibilité caméra, difficulté IA, ambiance jour/crépuscule/nuit, exposition, ombres et qualité graphique sont réglables et persistés. La qualité propose `auto`, `low` et `high` ; le mode automatique utilise le contrôleur adaptatif existant, le mode bas réduit la résolution et la densité des instances décoratives, et le mode haut restaure le décor complet avec un plafond de résolution de 2×. Le réglage historique `q` est importé. Les neuf commandes clavier sont reconfigurables avec échange automatique en cas de conflit, persistance et import des anciens réglages `bind/lab`. Les traductions sont portées en français, anglais, espagnol et arabe (direction RTL). Ces lots ont été confirmés verts localement.
| `sound()` | `client/audio/create-match-audio.ts` | Partiel | Les sons synthétiques d'attaque/esquive, cri, flair, impact de confrontation, battement de proximité, course, ambiance discrète et résultat sont reconstruits avec Web Audio API. Le contexte est initialisé depuis le geste de démarrage, suspendu à la pause et utilise son propre générateur aléatoire de présentation. Un gain maître expose un volume global ; le curseur du menu persiste le réglage dans `localStorage`. Les autres préférences audio et l'écoute sur appareils réels restent à valider. |
| `say()` | `showMessage()` | Équivalent | Les messages sont localisés, affichés pendant 3 secondes de jeu actif, puis effacés. Le compte à rebours est suspendu en pause ou lorsque l'onglet est masqué ; un changement de langue ne réinitialise pas sa durée. |
| `look()` et caméra | Contrôles de caméra dans `application.ts` | Partiel | Bascule V entre vue subjective et troisième personne, masquage du modèle en vue subjective, limites de pitch et FOV dynamique repris. Le champ de vision interpole chaque frame vers 92° lorsque la vitesse dépasse 12, sinon vers 72°, avec le facteur historique `dt * 4`. Le balancement et la secousse verticale historiques sont également reproduits dans le Client ; le cadrage et les autres effets de caméra restent à comparer visuellement. |
| `clashFrame()` | `client/effects/create-clash-intro.ts`, `client/audio/create-match-audio.ts` et orchestration dans `application.ts` | Partiel | Approche des deux modèles, pose d'impact, orbite et secousse de caméra pendant 3,8 s ; les deux sons historiques de l'impact sont déclenchés une seule fois après 1,8 s. |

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

Le Client reprend la présentation historique de `prototype.html` sans ajouter de perception au Core :
- une proie reçoit une alerte rouge lorsque le prédateur est à moins de 40 unités, ou lorsqu'il effectue un dash à moins de 60 ;
- lorsque le flair est actif, la flèche pointe vers l'adversaire et le vent fournit le même seuil de confiance directionnelle (> 0,3) que le prototype ;
- une direction incertaine est visuellement atténuée et légèrement brouillée ;
- le texte distingue danger, odeur nette ou faible, et proximité ;
- les libellés sont localisés en français, anglais, espagnol et arabe.

La distance, le rôle, le dash et le vent proviennent de l'état du match. Cette indication est une présentation Client et ne change ni `canDetect()`, ni l'IA, ni les conditions de victoire.

## 4. Écarts produit et Client encore ouverts

1. **Sélection et configuration :** le menu permet de choisir les quatre biomes, le camp du joueur (proie ou prédateur) et les espèces compatibles ; l'IA prend le rôle opposé. Le biome, le rôle du joueur et les deux espèces sélectionnées sont persistés puis restaurés après validation par le catalogue Core et les options du biome ; l'ambiance jour/crépuscule/nuit n'est active qu'en savane. Difficulté IA, sensibilité caméra, volume et réglages graphiques restent migrés avec persistance.
2. **Scénario initial :** `src/client/biomes/savanna/savanna-application.ts`, `src/client/biomes/prairie/prairie-application.ts`, `src/client/biomes/forest/forest-application.ts` et `src/client/biomes/desert/desert-application.ts` implémentent le contrat partagé `MatchScenario`. Au lancement d'un match, `randomizeMatchScenario()` tire les coordonnées X des deux animaux dans [-15, 15] et celle du refuge dans [-30, 30]. Pour la savane et la prairie, il tire aussi le vent dans [0, 7], conserve les Z historiques (prédateur -45, proie 0) et génère les 30 zones historiques : X et Z dans [-80, 80], rayon dans [5, 11]. Le scénario source reste immuable ; Web Crypto est indépendant du flux `Math.random` consommé par l'IA. Le applicatione reconstruit la scène avec le scénario tiré avant de créer le match, de sorte que les zones visibles et les zones transmises au Core sont exactement les mêmes. Forêt et désert gardent leurs quatre zones fixes propres à leur conception.
3. **Données visuelles :** chaque biome possède une configuration de présentation et un constructeur de scène dédié. La savane dispose de son sol texturé, de son ciel shader, de ses zones de camouflage, de son refuge et de lots décoratifs instanciés. Prairie, forêt et désert possèdent également leurs sols, ciels, décors, zones de camouflage et refuges spécifiques. Les quatre biomes utilisent `createBiomeVisualRandom()` avec des graines distinctes, isolées du hasard de simulation. Le détail des couches et animations encore différentes du prototype reste à comparer.
4. **Espèces et représentation :** les quatorze espèces du catalogue sont sélectionnables selon leur biome et leur rôle, et disposent d'un modèle Client. Les données de présentation sont séparées par espèce, le maillage statique est fusionné et les parties animées sont isolées ; les proportions et le rendu final restent à contrôler par captures comparatives.
5. **Biomes :** les quatre biomes sont raccordés au menu et au cycle de partie. Chaque biome lance ses espèces et son scénario propres ; les tests navigateur couvrent sélection, persistance, scène, espèces, démarrage du match et absence d'erreurs navigateur.
6. **Animations et effets :** locomotion des membres, ailes des oiseaux, bond vertical et cadence accélérée du lapin (seule espèce qui les possède dans le prototype), poussières ambiantes, flair directionnel à 14 particules et introduction cinématique de confrontation sont migrés côté Client. Le vent anime maintenant la végétation des quatre biomes via un shader partagé ; l'impact sonore historique est déclenché une fois au seuil de 1,8 s.

### Introduction cinématique de confrontation

La séquence Client reprend les paramètres de `prototype.html` : durée totale de 3,8 s ; animaux initialement à X = -9,3 et +9,3 ; approche déclenchée à 0,7 s et étalée sur 1,1 s avec progression cubique ; rebond terrestre, maintien en altitude des espèces volantes, animation des pattes et des ailes, mouvement de tête et pose d'impact après 1,8 s. La caméra conserve le FOV de 55°, l'orbite et le rayon dépendant du format d'écran du prototype, ainsi que sa secousse aléatoire amortie. Le son d'impact est joué une seule fois par le Client.

L'habillage HTML reprend le placement inférieur des noms, la typographie condensée italique, les entrées latérales, le VS qui surgit à l'impact et le bandeau supérieur suivi du dégradé sombre inférieur ; les tailles et marges s'adaptent aux écrans étroits. Les tests unitaires vérifient les rotations de pattes/ailes, la secousse caméra et les poses ; le test navigateur vérifie les noms sélectionnés, le style de présentation et la transition vers le HUD.
7. **Audio :** les sons synthétiques connus du prototype sont reconstruits dans `create-match-audio.ts` avec Web Audio API. Le volume global et sa persistance sont migrés ; l'écoute sur appareils réels reste à valider.
8. **Options et persistance :** volume, sensibilité caméra, difficulté IA, ambiance, exposition, ombres, modes de qualité graphique, neuf commandes clavier reconfigurables, langues fr/en/es/ar et configuration de sélection (biome, rôle, espèces) sont portés côté Client avec persistance et import des préférences historiques correspondantes. Ces lots ont été validés localement. Le bouton de réinitialisation reprend la portée historique : touches, volume, sensibilité, difficulté et exposition. La langue, l'ambiance, les ombres, la qualité graphique et le mode développeur restent inchangés.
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
- tests navigateur du applicatione, dont la persistance des réglages graphiques et de biome, les quatre biomes, le changement de listes d'espèces et le démarrage des matchs correspondants.

Ces tests prouvent les contrats des modules testés, pas la parité visuelle et fonctionnelle complète avec `prototype.html`. Il manque encore des parcours comparatifs portant sur le catalogue, les menus/options, les animations et les effets historiques ; l'audio doit aussi être écouté sur des appareils réels.

## 6. Priorités de continuation

Ordre de validation après basculement des entrées :

1. **Valider localement les quatre biomes et les deux rôles** : exécuter TypeScript, tests unitaires, E2E et build ; vérifier la sélection, la persistance, les espèces, les scènes et les démarrages de match.
2. **Comparer les quatre biomes au prototype** : vérifier les parcours complets, les règles, les capacités, les conditions de victoire et les limites de présentation restantes.
3. **Compléter la savane** : vérifier les couches de décor historiques restantes et comparer visuellement les environnements avec le prototype.
4. **Valider l'audio sur appareils réels** et comparer des parcours complets prototype/applicatione.
5. **Validation du basculement** : vérifier localement les tests, le build et l'accès aux deux pages ; conserver `prototype.html` comme référence et `index.html` comme entrée principale.

## 7. Décision

Le Core de simulation de base est suffisamment structuré et déjà utilisé par le applicatione. Le prochain chantier principal n'est donc pas une nouvelle extraction massive de `move()` ou `update()`. Les quatre biomes sont maintenant raccordés au Client ; le travail restant porte sur la comparaison complète avec le prototype et la migration des écarts de présentation et d'interaction.

`prototype.html` reste la référence historique ; `index.html` est l'entrée principale de l'application migrée. Le découpage de `src/client/application.ts` est différé jusqu'à la validation complète de la migration.


### Retour de détection dans le HUD

Le HUD du applicatione appelle `canDetect()` avec la définition et la position de l'IA, la position/vitesse du joueur, le vent et les zones de camouflage. Il affiche l'avertissement localisé « vous êtes repéré » lorsque l'IA détecte actuellement le joueur. Cela reproduit l'indicateur du prototype, sans confondre la mémoire de poursuite `knownTarget` de l'IA avec une détection dans la frame courante. Le test E2E vérifie le cas initial de la savane où le joueur est dans le champ de vision de la lionne.

### Variation des positions de départ

Le lancement d'un match crée une copie du scénario du biome et tire les deux X animaux et le X du refuge dans les plages historiques. Pour la savane et la prairie, le vent et les 30 zones de camouflage sont également générés ; la scène est reconstruite avec ces données avant la création du match. Web Crypto garde ces tirages séparés de l'IA. Les scénarios sources restent immuables ; les Z des animaux restent définis par biome. Les marqueurs visuels suivent l'abscisse du refuge Core.

### Statistiques de fin de match

Le Client suit la distance minimale entre les deux animaux pendant la simulation. À la fin du match, l’écran de résultat affiche la durée écoulée, la faim du prédateur plafonnée à 100 % et cette distance minimale à une décimale, en complément de la raison de victoire. Ces métriques sont calculées et présentées côté Client ; elles ne modifient pas le Core.

### Configuration de sélection persistée

Le rôle du joueur et les identifiants des espèces joueur/IA sont enregistrés dans une clé dédiée du stockage Client. À la restauration, les identifiants sont vérifiés dans le catalogue Core, puis les listes sont recalculées selon le biome et les rôles opposés. Les valeurs devenues incompatibles ne sont pas conservées. Un test E2E couvre le rechargement dans un même biome puis le changement de biome et un nouveau rechargement.


## 8. Animation de la végétation par le vent

Le module Client `apply-biome-wind.ts` injecte une oscillation légère dans le vertex shader des matériaux instanciés. Une horloge commune, mise à jour par la boucle de rendu, évite quatre animations indépendantes. Les amplitudes sont des paramètres de présentation : savane 0,22 (valeur historique), prairie 0,13, forêt 0,075 et désert 0,035. Les herbes de prairie, canopées/arbustes/fougères de forêt et buissons du désert sont concernés ; les éléments rigides ne sont pas déformés. La clé de cache du programme shader inclut l'amplitude et les hooks préexistants sont préservés. Les tests unitaires vérifient l'injection, le partage de l'uniforme et le raccordement des matériaux à chaque biome. Le rendu WebGL réel reste à valider dans la suite navigateur et sur appareils représentatifs.


## Modèles animaux — refonte de structure et de rendu

Les 14 dossiers d'espèces exposent chacun une factory et leurs données de présentation. La construction partagée est séparée en contrats (`animal-model-config.ts`), contexte de création (`create-animal-model-context.ts`), builder oiseaux (`create-bird-animal-model.ts`), builder quadrupèdes (`create-quadruped-animal-model.ts`) et orchestrateur (`create-animal-model.ts`). Aucun builder générique ne choisit une particularité visuelle en comparant le nom d'une espèce.

Le corps et ses détails statiques sont fusionnés dans un mesh ; les détails de tête sont fusionnés dans un second mesh, enfant du pivot `animal-head`. La tête reste donc animable. Les quadrupèdes comptent 6 meshes (corps, tête, quatre pattes) et les oiseaux 4 (corps, tête, deux ailes). Les matériaux de surface et de détails sont partagés et ne sont pas libérés par le `dispose()` d'un modèle. Les sphères utilisent 10×8 segments, les cylindres 6 segments et les sections loft 12 segments radiaux.

Les tests vérifient les 14 espèces, leurs détails distinctifs, les couleurs de sommets, les pivots, les animations, les géométries finies et un budget inférieur à 20 000 sommets par modèle. Ce budget protège contre une régression de complexité ; il ne constitue pas une mesure de FPS. Le mode développeur affiche les meshes et sommets des modèles actifs, les appels de rendu, triangles, géométries, textures, shaders, FPS, temps d'image et mémoire JS si disponible. La parité visuelle et les performances réelles restent à confirmer par comparaison navigateur avec le prototype.


## 0.6 Lot E — reconstruction de l’interface du menu principal

Le menu principal du applicatione n’est plus un formulaire modal. Il présente le titre, quatre boutons de biome, deux panneaux distincts « Joueur » et « Intelligence artificielle », un séparateur de duel et le bouton de lancement. Les choix d’espèces sont des boutons accessibles avec un état sélectionné visible. Le camp du joueur peut être choisi directement ou inversé avec « Changer de camp » ; le rôle de l’IA reste toujours l’opposé.

Les deux panneaux affichent leur propre fiche : nom, description et évaluations sur cinq pour la vitesse, l’endurance, la perception et la discrétion. Ces évaluations réutilisent les mêmes données de catalogue et les mêmes formules de présentation déjà utilisées pour la fiche joueur ; aucun second catalogue de statistiques n’est introduit. La scène 3D d’aperçu existante continue de suivre les deux identifiants sélectionnés.

Les réglages sont regroupés derrière le bouton « Options ». Le même conteneur de réglages est déplacé entre les options du menu et les options de pause, sans dupliquer les contrôles ni perdre leur état. Les sélecteurs natifs existants restent la source de vérité interne : les boutons de présentation déclenchent leurs changements, ce qui conserve les handlers, la persistance et la validation du lancement. Les traductions des nouveaux libellés sont ajoutées aux quatre langues déjà prises en charge.

Un test E2E dédié couvre les deux fiches, les quatre statistiques IA, le changement de camp, le choix des deux espèces, le changement de biome et l’ouverture/fermeture des options. La suite locale doit encore confirmer TypeScript, unit tests, E2E, build, rendu responsive et apparence réelle ; les tests automatisés ne prouvent pas une parité pixel à pixel.

## 0.5 Lot D — cadrage et animation de l'aperçu du menu

L'audit direct de `prototype.html` a confirmé que le prototype place le modèle joueur à l'origine et le modèle adverse à `(2.6, hauteur de vol, -2.5)`. Les rotations sont respectivement `0.5` et `-0.6`. La caméra suit `angle = sin(timestamp / 4000) * 0.5 + 0.25`, conserve un champ de vision de `50°`, se place à un rayon de `6.5` et regarde le point `(0.6, hauteur de cadrage, -0.5)`. Les oiseaux battent des ailes avec une amplitude de `0.4` et une phase `sin(timestamp / 200)` dans cet aperçu.

Le applicatione reprend ces paramètres sans toucher au cadrage des matchs. Les modèles ne reçoivent plus d'échelle artificielle ; leur échelle anatomique reste celle de leur définition. L'animation de match conserve son amplitude d'ailes par défaut (`0.45`) ; l'API du modèle accepte une amplitude optionnelle afin que le menu utilise `0.4` et son rythme propre.

Les tests unitaires vérifient que l'amplitude spécifique de l'aperçu ne modifie pas l'animation de match. L'E2E vérifie les positions des deux modèles, le champ de vision, l'évolution de l'angle de caméra et la hauteur du modèle volant. La comparaison visuelle par captures reste à faire : ces tests valident les paramètres et le comportement, pas une équivalence pixel à pixel.


## Altitude initiale des animaux volants

Le prototype initialise à 14 unités tout animal dont la définition porte `fly`, qu'il soit contrôlé par le joueur ou par l'IA ; les animaux terrestres commencent à 0. `createMatch()` applique maintenant cette altitude à partir de `AnimalDefinition.canFly` lors de la construction de chaque état. Le Core conserve ensuite sa règle existante de retour progressif vers 14 lorsqu'aucun dash n'est actif. Les tests unitaires couvrent les deux rôles et les tests navigateur vérifient l'altitude initiale du joueur et de l'IA dans la prairie.

## Correction visuelle du menu et du Clash Intro — 27 décembre 2026

La première reconstruction du menu conservait les interactions, mais son système de panneaux arrondis et sa largeur maximale de 1 440 px s'écartaient de la composition du prototype. La présentation a été réorganisée autour de sa structure visuelle : identité INSTINCT centrée, navigation des quatre biomes, deux colonnes Proies/Prédateurs sans cartes flottantes, fiche de caractéristiques et action COMBATTRE. Les sélecteurs et les réglages existants restent branchés sur les mêmes états et événements.

Le Clash Intro utilise maintenant trois pistes de grille symétriques. La piste centrale a une largeur explicite et les deux pistes latérales partagent l'espace restant : le centre du VS ne dépend donc plus de la longueur des noms. Les rôles sont affichés sous les noms.

Pour la scène 3D de confrontation, chaque modèle reçoit une échelle temporaire calculée à partir de sa boîte englobante afin d'éviter qu'une petite espèce disparaisse face à une grande. La caméra calcule ensuite une distance à partir des dimensions projetées de la boîte englobante combinée, pour tenir dans les champs horizontal et vertical. En portrait, l'écartement des animaux est temporairement resserré afin d'éviter un cadrage excessivement lointain. Les échelles originales sont restaurées avant le début de la simulation : cette normalisation ne change pas la taille des animaux en gameplay.

Les tests vérifient la composition du menu, l'absence de débordement horizontal sur petit écran, le centrage géométrique du VS, l'ajustement de la caméra en deux orientations et la restauration des échelles de gameplay. Ces assertions vérifient la structure et la géométrie CSS/Three.js ; une validation visuelle humaine sur les navigateurs et appareils cibles reste nécessaire.
