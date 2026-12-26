# État du projet — Instinct FoodChain

Dernière mise à jour : 26 décembre 2026.

## 1. Références et règle de migration

- Dépôt : `Ishaq74/instinct-foodchain`, branche `main`.
- `index.html` est le prototype historique et la référence fonctionnelle/visuelle.
- `pilot.html` est le point d'entrée expérimental de la nouvelle application Client.
- Le pilote ne remplace pas encore le prototype. Aucun renommage de point d'entrée ni suppression de `pilot.html` n'est autorisé avant une validation de parité suffisamment complète.

## 2. Architecture réellement en place

- **Core** : règles de simulation TypeScript indépendantes de Three.js et du DOM.
- **Application** : cycle de vie du match, contrat des entrées et orchestration des ticks fixes.
- **Client** : adaptateurs clavier/tactile, rendu Three.js, interface, localisation et configuration des commandes du pilote.
- **Prototype** : reste autonome dans `index.html`.

Le Core est déjà branché au pilote. La chaîne exécutée par celui-ci passe par `advanceClientMatchFrame()`, `advanceMatchFixedSteps()`, `advanceMatchState()` et `advanceMatchFrame()`, puis les systèmes de déplacement, d'IA, de timers et de victoire. Les extractions décrites comme « non intégrées au prototype » dans l'audit gameplay ne sont pas branchées à l'ancien `index.html), mais elles sont utilisées par le nouveau pilote.

## 3. Fonctionnalités du pilote en place

| Domaine | État actuel |
|---|---|
| Simulation Core | Branchée au pilote ; règles de déplacement, actions, IA, timers et victoire exécutées par la boucle de simulation. |
| Horloge | Ticks fixes indépendants du rendu ; les commandes ponctuelles ne sont consommées qu'au premier tick concerné. |
| Cycle de vie | Menu, partie, pause et fin de partie gérés côté Application. |
| Entrées clavier | Branchées : ZQSD, WASD, flèches et commandes ponctuelles ; V bascule entre vue subjective et troisième personne. |
| Entrées tactiles | Joystick analogique, boutons d'action et glissement caméra ; validation en émulation navigateur, appareil réel restant à vérifier. |
| Sélection d'espèces, de biome et de camp | Savane : gazelle/zèbre contre lionne/guépard ; prairie : lapin contre faucon/renard ; forêt : cerf/lièvre contre loup/lynx ; désert : gerboise contre fennec/aigle royal. Le joueur peut choisir le rôle proie ou prédateur ; l'IA prend le rôle opposé. Le biome, le rôle et les deux espèces sélectionnées sont persistés et restaurés après rechargement, avec validation des espèces selon le biome et les rôles disponibles. |
| Simulation des espèces | Les définitions Core sélectionnées sont transmises au match. |
| Rendu des animaux | Quatorze constructeurs d'espèces ; contexte, matériaux et géométries partagés ; builders séparés oiseaux/quadrupèdes ; corps et détails de tête fusionnés séparément, avec pivot de tête conservé ; 6 meshes par quadrupède (corps, tête, 4 pattes) et 4 par oiseau (corps, tête, 2 ailes). Résolution géométrique réduite. La parité visuelle reste à confirmer par captures comparatives. |
| Environnement | Scènes de savane, prairie, forêt et désert raccordées au menu et au cycle de partie ; chaque scène utilise son scénario Core et ses espèces. Le désert comprend son ciel shader, ses dunes, ses rochers instanciés, ses buissons arides, ses cactus et son refuge. L'ambiance jour/crépuscule/nuit est réservée à la savane. |
| Présentation | HUD, messages, pause et écran de résultat présents ; caméra subjective/à la troisième personne avec masquage du modèle joueur en vue subjective, FOV dynamique historique (72° au repos, 92° au-dessus de 12 unités de vitesse, lissage `dt * 4`), balancement vertical lié à la foulée et secousse discrète pendant les déplacements rapides au sol ; les statistiques de fin affichent durée, faim du prédateur et distance minimale entre animaux ; le HUD signale la détection actuelle par `canDetect()` et reprend la flèche directionnelle d'instinct du prototype (danger, direction et confiance du flair, proximité) ; rochers, touffes d'herbe, acacias et rochers lointains migrés en instances ; animation de vent par shader sur la végétation des quatre biomes, avec amplitude propre à chaque présentation ; 300 poussières ambiantes en savane ; flair directionnel à 14 particules piloté par le Core ; introduction pré-match de 3,8 s avec approche, pose d'impact et caméra orbitale/secouée ; audio synthétisé branché aux actions, cris, flair, impact, proximité et résultats ; volume global réglable depuis le menu et persisté localement ; résolution de rendu adaptative fondée sur des fenêtres de 60 images, avec réduction après deux fenêtres lentes et récupération après six fenêtres rapides ; parité complète non atteinte. |

### Présentation des espèces

Le module Client `src/client/animals/animal-presentation.ts` porte une hauteur des yeux explicite pour chacune des 14 espèces. La caméra utilise cette valeur en vue subjective et pour sa cible en troisième personne. La fiche du menu affiche également la discrétion selon la formule historique `round(2.6 / eyeHeight)`, bornée de 1 à 5. Les valeurs des sept espèces du prototype sont conservées ; les valeurs des sept espèces ajoutées pendant la migration sont des paramètres visuels Client qui restent à comparer au rendu attendu. Le développeur a confirmé que les tests unitaires, E2E et le build de ce lot étaient verts localement.

## Mode développeur, journal et vignette de danger

Le pilote reprend le mode développeur historique avec activation F2/F3 et un réglage dans les options. Les métriques Three.js et navigateur sont actualisées toutes les 500 ms ; la mémoire JS n'est affichée que si `performance.memory` existe. Le journal conserve les neuf derniers événements (messages, erreurs, création du décor, début et fin de match). La vignette rouge apparaît pour une proie à moins de 30 m de l'adversaire et suit le calcul de flou du prototype ; elle reste noire dans les autres cas. Ces éléments sont des présentations Client et ne changent pas le Core.

## 4. Core et catalogue de données

Le catalogue Core contient les définitions des espèces réparties par biome. La disponibilité d'une définition dans le catalogue ne signifie pas que l'espèce est déjà jouable dans le Client : son biome, son modèle, ses animations et ses contrôles doivent également être pris en charge. La forêt est intégrée au pilote avec les espèces cerf/lièvre (proies) et loup/lynx (prédateurs). Le désert est également raccordé avec la gerboise (proie) et le fennec/aigle royal (prédateurs).

Les modules Core extraits couvrent notamment :
- distance horizontale, camouflage et détection ;
- locomotion, endurance, dash, vol et actions ;
- décision et exécution de l'IA ;
- cri et effets gameplay associés ;
- état initial, timers, conditions de victoire et progression d'une frame.

Le détail de la parité des fonctions historiques et des limites restantes est dans `docs/audit/04-function-parity.md`. Les règles historiques détaillées sont dans `docs/audit/02-gameplay-rules.md`.

## 5. Écarts connus avant parité prototype

- Génération du scénario : les modules `src/client/biomes/savanna/savanna-pilot.ts`, `src/client/biomes/prairie/prairie-pilot.ts`, `src/client/biomes/forest/forest-pilot.ts` et `src/client/biomes/desert/desert-pilot.ts` centralisent les coordonnées de départ, le refuge, le vent et les zones de camouflage de chaque biome. Au lancement, `randomizePilotScenario()` tire les deux coordonnées X des animaux dans [-15, 15], l'abscisse du refuge dans [-30, 30] et, pour la savane et la prairie historiques, l'angle du vent dans [0, 7] ainsi que les 30 zones de camouflage du prototype (X/Z dans [-80, 80], rayon dans [5, 11]). Les prédateurs historiques démarrent à Z=-45, les proies à Z=0. La scène est reconstruite avec ce même scénario : le décor visible et les zones utilisées par le Core sont identiques. La forêt et le désert conservent leurs quatre zones conçues pour ces biomes. Le scénario source reste immuable et tous les tirages utilisent Web Crypto, indépendamment du flux `Math.random` de l'IA. Le marqueur visuel est déplacé à la même abscisse que le refuge Core et revient à sa position de référence au retour au menu.
- Présentation de la savane : `src/client/biomes/savanna/savanna-presentation.ts` centralise les paramètres visuels, dont les 300 particules ambiantes ; `src/client/biomes/create-biome-atmosphere.ts` crée et anime les poussières flottantes indépendamment du Core ; `src/client/biomes/savanna/create-savanna-environment.ts` assemble la scène ; `src/client/biomes/savanna/create-savanna-sky.ts` construit le dégradé shader et son halo solaire ; `src/client/biomes/savanna/create-savanna-ground.ts` construit le sol subdivisé, ses couleurs de sommets et sa texture procédurale. `src/client/biomes/savanna/create-savanna-decor.ts` ajoute les rochers, 9 000 brins d'herbe (6 500 dans les zones de camouflage et 2 500 en terrain ouvert) et les rochers lointains ; `create-savanna-trees.ts` reconstruit les 45 troncs et canopées historiques. Les textures et éléments décoratifs utilisent des graines locales déterministes, indépendantes du hasard de simulation.
- Catalogue de sélection : le menu filtre les espèces jouables selon le biome et le rôle choisi. Savane : gazelle/zèbre et lionne/guépard ; prairie : lapin et faucon/renard ; forêt : cerf/lièvre et loup/lynx ; désert : gerboise et fennec/aigle royal. Le joueur peut incarner l'un ou l'autre rôle ; l'IA reçoit automatiquement le rôle opposé.
- Modèles : les 14 dossiers d'espèces exposent leurs factories et leurs données de présentation dans `src/client/animals/{espèce}/model.ts`. Dans `shared/`, `animal-model-config.ts` porte les contrats, `create-animal-model-context.ts` prépare les matériaux et registres de ressources, `create-bird-animal-model.ts` et `create-quadruped-animal-model.ts` construisent les anatomies, et `create-animal-model.ts` orchestre la fusion et l'animation. Le corps et les détails de tête sont fusionnés dans deux meshes statiques distincts ; le second reste enfant d'un pivot de tête indépendant. Chaque quadrupède compte donc 6 meshes (corps, tête, quatre pattes animées) et chaque oiseau 4 (corps, tête, deux ailes animées). Les captures comparatives restent nécessaires pour confirmer les proportions et le rendu final.
- Biomes : les quatre scènes sont raccordées au sélecteur et au cycle de partie. La prairie utilise son scénario dédié et sa scène (sol coloré, ciel en dégradé, 9 000 brins d'herbe dont 6 500 dans les 30 zones de camouflage historiques, 45 arbres, haies, fleurs, rochers, collines lointaines, mare et refuge). La forêt utilise son scénario dédié et sa scène tempérée (ciel shader, sol, 190 arbres instanciés, sous-bois, fougères, rochers, troncs, quatre zones de camouflage et refuge). Le désert utilise son scénario dédié, un sol à dunes douces, un ciel shader, des rochers et buissons instanciés, des cactus, quatre zones de camouflage et un refuge. Les placements décoratifs utilisent un flux visuel xorshift32 déterministe, séparé du hasard du Core. La savane et la prairie reproduisent les 9 000 brins d'herbe (6 500 dans les 30 zones et 2 500 en terrain ouvert) et les 45 arbres du prototype. Les espèces correspondantes sont sélectionnables dans chaque biome. Le changement de biome reconstruit la scène, adapte les espèces disponibles, réapplique la qualité graphique et libère les ressources de l'ancienne scène. L'ambiance jour/crépuscule/nuit reste réservée à la savane.
- Animations et effets : le vent anime par shader les touffes de la savane, les herbes de prairie, les canopées et fougères de forêt, ainsi que les buissons du désert. Le temps est partagé par les quatre scènes ; les amplitudes sont centralisées dans leurs présentations (savane 0,22 ; prairie 0,13 ; forêt 0,075 ; désert 0,035), avec des facteurs locaux plus doux pour les canopées et plus forts pour les fougères. Les 300/220/140/180 particules ambiantes, la locomotion des modèles animaux, les ailes des oiseaux, les bonds du lapin, du lièvre et de la gerboise, le flair directionnel à 14 particules et l'introduction cinématique de confrontation sont migrés dans leurs modules Client. Les effets audio synthétiques historiques sont branchés via le service audio dédié.
- Audio : `src/client/audio/create-match-audio.ts` reconstruit avec Web Audio API les sons synthétiques historiques (attaques/esquives, cris, flair, impact de confrontation, battement de proximité, course, ambiance discrète et résultat). Le contexte est créé à la première action utilisateur, suspendu à la pause et isolé du hasard Core. Un gain maître contrôle le volume de tous les sons ; le curseur du menu persiste sa valeur dans `localStorage`. Les autres préférences audio et une validation d'écoute sur appareils réels restent à faire.
- Interface et options : volume, sensibilité caméra, difficulté IA, ambiance jour/crépuscule/nuit, exposition, ombres et qualité de rendu sont migrés avec persistance. Le mode de qualité propose `auto` (ajustement adaptatif existant), `low` (échelle de rendu réduite et densité des instances décoratives abaissée) et `high` (décor complet et plafond de résolution historique de 2×). Le réglage historique `q` est importé. `src/client/graphics/adaptive-render-quality.ts` ajuste uniquement l'échelle de résolution en mode automatique à partir de fenêtres de 60 images ; les pauses longues supérieures à 100 ms sont ignorées. `src/client/localization.ts` porte les traductions en français, anglais, espagnol et arabe, avec direction RTL pour l'arabe. `src/client/keyboard-bindings.ts` porte les neuf commandes configurables, le remplacement avec échange en cas de conflit, la sauvegarde locale et l'import des anciens réglages `bind/lab`. Le lot de localisation, remappage clavier et qualité graphique a été confirmé vert localement par le développeur.
- Comparaison : les parcours complets du prototype et du pilote doivent encore être comparés.

Les fonctions annoncées dans le README sont une vision produit, pas une preuve d'implémentation. En particulier, le multijoueur, le matchmaking, les salons privés, la progression et les capacités générales à débloquer restent futurs ou non démontrés dans le code audité.

## 6. Validation

Le développeur a confirmé localement que le commit `1d0f81eaf5c53b158613d79e10c12cf58180a0fd` et les lots précédents étaient entièrement verts :
- `pnpm exec tsc --noEmit` : aucune erreur TypeScript ;
- `pnpm test` : 38 fichiers et 258 tests réussis ;
- `pnpm test:e2e` : 12 scénarios sur 12 réussis, dont la fin de partie, le retour au menu et le démarrage d'une nouvelle partie ;
- `pnpm build` : réussi, avec un avertissement de chunk Three.js supérieur au seuil de 500 kB.

Le développeur a ensuite confirmé que les lots de localisation, remappage clavier et qualité graphique manuelle/adaptative passaient localement : TypeScript, tests unitaires, E2E et build. Cette validation ne démontre pas à elle seule la parité visuelle et fonctionnelle complète avec `index.html`, ni le comportement sur appareil tactile réel.

## Options accessibles pendant une partie

Les options usuelles sont accessibles depuis le panneau de pause sans créer une seconde implémentation des réglages. Le Client déplace temporairement le conteneur DOM existant (langue, commandes configurables, volume, sensibilité, difficulté, ambiance, exposition, ombres, qualité et mode développeur) vers la vue Options, puis le replace dans le menu au retour. Les gestionnaires et clés de persistance restent uniques. La simulation et l’audio restent suspendus pendant les options ; Échap revient d’abord à la pause, puis reprend la partie depuis la pause. Le mode développeur F2/F3 reste à migrer.

## Options accessibles pendant une partie

Les options usuelles sont accessibles depuis le panneau de pause sans créer une seconde implémentation des réglages. Le Client déplace temporairement le conteneur DOM existant (langue, commandes configurables, volume, sensibilité, difficulté, ambiance, exposition, ombres et qualité) vers la vue Options, puis le replace dans le menu au retour. Les gestionnaires et clés de persistance restent uniques. La simulation et l’audio restent suspendus pendant les options ; Échap revient d’abord à la pause, puis reprend la partie depuis la pause. Le mode développeur F2/F3 reste à migrer.

## 7. Prochaine séquence de migration

1. Valider localement l'intégration du désert et vérifier les régressions sur les trois autres biomes.
2. Comparer les parcours complets prototype/pilote, notamment les interactions, la difficulté, les capacités et les conditions de victoire.
3. Vérifier l'audio et les contrôles tactiles sur appareils réels.
4. Décider seulement après cette validation du futur point d'entrée principal et du devenir de `pilot.html`.

Le contrat `PilotScenario` est partagé par `savannaPilotScenario`, `prairiePilotScenario`, `forestPilotScenario` et `desertPilotScenario`, dans leurs modules de scénario respectifs. Ces données ne contiennent ni objets Three.js ni état Core mutable. `createPilotMatch()` construit l'état Core à partir du scénario du biome choisi ; le rendu utilise les coordonnées de refuge et de zones utiles à la scène. Les quatre configurations sont déterministes. Aucun nouveau paquet n'est ajouté.


## Prévisualisation 3D du menu

Le menu du pilote affiche maintenant les deux modèles 3D sélectionnés, sur l'environnement du biome actif. Le changement de rôle, d'espèce ou de biome reconstruit uniquement le modèle concerné ; les ressources du modèle remplacé sont libérées. Le retour au menu après une partie réinitialise la caméra et réutilise les modèles de prévisualisation. Le démarrage remplace proprement ces modèles par ceux de la partie. Le test navigateur vérifie les espèces affichées dans la scène et la transition vers une partie. Cette prévisualisation est une première parité fonctionnelle ; le cadrage et la composition restent à comparer au prototype.


## Fiche des caractéristiques animales

Le menu du pilote affiche la fiche de l'espèce contrôlée par le joueur : description historique localisée et notes de vitesse, d'endurance et de perception. Les notes reprennent les formules du prototype (`sprintSpeed / 4.2`, `40 / staminaDrain`, `visionRange / 18`), arrondies puis bornées de 1 à 5. Les valeurs proviennent exclusivement du catalogue Core ; les libellés et descriptions restent dans la présentation Client. Le test navigateur couvre les changements d'espèce, de rôle, de biome et de langue.


## Persistance de la configuration de partie

Le pilote sauvegarde maintenant dans `instinct.client.selection` le rôle du joueur et les deux espèces sélectionnées. Au chargement, les valeurs sont validées contre le catalogue Core puis filtrées par biome et rôles opposés ; une valeur invalide ou incompatible retombe sur la première espèce jouable du groupe correspondant. Le changement de biome sauvegarde également les espèces effectivement sélectionnées après adaptation. La persistance reste côté Client et n'altère pas les règles Core.


### Retour de détection et direction de l'instinct dans le HUD

Le Client applique trois tirages indépendants aux positions horizontales de départ : les deux animaux dans [-15, 15] et le refuge dans [-30, 30], comme dans le prototype. Le marqueur visuel du refuge suit sa position logique pour chacun des quatre biomes ; le scénario de référence reste immuable et le hasard de présentation est isolé de celui de l’IA.

Le Client calcule à chaque mise à jour du HUD si l'IA détecte le joueur à cet instant, en réutilisant `canDetect()` avec les positions, la vitesse, le vent, la portée visuelle et les zones de camouflage du match. L'indicateur « vous êtes repéré » reste distinct de la mémoire différée de poursuite de l'IA.

Le HUD reprend aussi le retour directionnel historique : une flèche rouge signale le danger lorsque le joueur est une proie proche du prédateur ; pendant le flair, elle pointe vers l'adversaire et reprend le seuil de confiance lié au vent (> 0,3), avec atténuation et léger brouillage lorsque la direction est incertaine. Le texte indique danger, odeur nette ou faible et proximité. Les libellés sont localisés dans les quatre langues prises en charge. Ce calcul reste côté Client et ne modifie pas les règles Core.


## Atmosphère des quatre biomes

Les quatre scènes possèdent maintenant une couche atmosphérique animée. La savane conserve ses 300 poussières historiques ; la prairie ajoute 220 particules claires, la forêt 140 particules de sous-bois et le désert 180 grains de poussière. Les quatre biomes partagent l'unique module `src/client/biomes/create-biome-atmosphere.ts`. Les paramètres et les nombres de particules sont centralisés dans chaque fichier `*-presentation.ts` (300, 220, 140 et 180 respectivement), sans duplication dans le pilote. Le générateur visuel est déterministe et indépendant de l'IA ; la mise à jour est bornée par le delta de rendu. Le test unitaire couvre l'initialisation, la reproductibilité, la dérive, la retombée et le rebouclage ; le test navigateur vérifie la présence de la bonne couche après chaque changement de biome.


## Animation de la végétation par le vent

Les quatre biomes utilisent maintenant `apply-biome-wind.ts`, un unique ajout de vertex shader pour les maillages instanciés. Le pilote fournit une horloge commune à partir du timestamp de rendu ; chaque fichier de présentation définit l'amplitude du vent. La savane conserve son amplitude historique de 0,22 ; la prairie utilise 0,13, la forêt 0,075 et le désert 0,035. La prairie anime ses herbes, la forêt ses canopées, arbustes et fougères, et le désert ses buissons ; les rochers, troncs et cactus restent statiques. Le helper conserve les hooks shader et clés de cache préexistants. Aucun paquet supplémentaire n'est requis.


## Organisation des biomes côté Client

Chaque biome possède maintenant son propre dossier, qui regroupe son scénario, sa présentation et ses constructeurs de scène :

- `src/client/biomes/savanna/` : scénario, présentation, environnement, ciel, sol, ambiance, herbes, rochers, arbres et rochers lointains ; `create-savanna-decor.ts` compose les couches.
- `src/client/biomes/prairie/` : scénario, présentation, environnement, ciel, sol, arbres, herbes, rochers, haies, fleurs et points de paysage (mare/collines) ; `create-prairie-vegetation.ts` compose les couches.
- `src/client/biomes/forest/` : scénario, présentation, environnement, ciel, sol, arbres/canopées, sous-bois/fougères et détails du sol (rochers/troncs) ; `create-forest-vegetation.ts` compose les couches.
- `src/client/biomes/desert/` : scénario, présentation, environnement, ciel, dunes/sol, rochers, broussailles et cactus ; `create-desert-decor.ts` compose les couches.

La racine `src/client/biomes/` ne contient que les mécanismes réellement communs : `create-biome-atmosphere.ts`, `apply-biome-wind.ts`, `create-biome-visual-random.ts`, `create-biome-instances.ts` (construction générique des lots instanciés), le contrat/générateur `pilot-scenario.ts` et le constructeur de match partagé `create-pilot-match.ts`. Les tests propres à chaque biome suivent la même organisation sous `tests/client/biomes/{savanna,prairie,forest,desert}/` : tests de scène, tests des couches de présentation et tests de configuration ; la savane ajoute les tests de son ambiance historique. Les tests des mécanismes communs d'atmosphère et de vent sont directement sous `tests/client/biomes/` ; la construction générique des instances est exercée par les tests de couches des quatre biomes.

La génération des placements décoratifs utilise maintenant un flux visuel xorshift32 déterministe, avec une graine distincte pour chaque biome. Aucun constructeur de scène ne consomme `Math.random` : la création/reconstruction d'un décor ne décale donc plus les tirages utilisés par l'IA. Un test commun vérifie cette isolation pour les quatre scènes.


## Architecture et optimisation des modèles animaux

Les 14 dossiers d'espèces exposent chacun une factory et leurs données de présentation dans `src/client/animals/{espèce}/model.ts`. La construction est répartie en responsabilités :
- `animal-model-config.ts` définit les contrats de configuration des oiseaux et des quadrupèdes ;
- `create-animal-model-context.ts` prépare le groupe, les matériaux partagés, les utilitaires de création et les registres de géométries/pivots possédés ;
- `create-bird-animal-model.ts` et `create-quadruped-animal-model.ts` construisent chacun leur anatomie sans branche conditionnelle liée au nom d'une espèce ;
- `create-animal-model.ts` valide la configuration, orchestre le builder, fusionne le statique et expose l'animation ainsi que la libération des géométries.

Le corps et ses détails statiques sont fusionnés dans un mesh ; les détails de tête sont fusionnés dans un second mesh, enfant d'un pivot `animal-head` indépendant. La tête reste donc animable, notamment pendant la cinématique de confrontation. Les quadrupèdes conservent quatre pivots de pattes et comptent 6 meshes au total (corps, tête, quatre pattes) ; les oiseaux conservent deux pivots d'ailes et comptent 4 meshes (corps, tête, deux ailes). Les sphères utilisent 10×8 segments, les cylindres 6 segments et les sections loft 12 segments radiaux. La surface et la palette de détails sont partagées et ne sont jamais libérées par le `dispose()` d'un modèle.

Le mode développeur expose aussi le nombre de meshes et de sommets des deux modèles animaux actifs, en plus des appels de rendu, triangles, géométries, textures, shaders, FPS et temps d'image. Les tests couvrent les 14 espèces, les pivots de tête, les géométries finies et bornées à moins de 20 000 sommets par modèle. Cette borne est une protection contre les régressions de complexité, pas une mesure de FPS. La parité visuelle et les performances réelles restent à confirmer dans le navigateur avec le prototype comme référence.
