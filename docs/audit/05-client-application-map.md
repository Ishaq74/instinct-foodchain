# Audit 05 — Carte des responsabilités de l'application Client

Date de lecture : 28 décembre 2026.
Fichier étudié : `src/client/application.ts` (2 115 lignes après la neuvième extraction).
Portée : audit statique des imports, fonctions, états partagés et points d'entrée. Ce document ne prétend pas mesurer les performances runtime. Les plages ci-dessous décrivent le commit indiqué ; elles doivent être recalées après chaque extraction.

## 1. Diagnostic

`application.ts` est le principal point de concentration des responsabilités Client. Il importe directement les systèmes spécialisés, initialise les ressources globales du navigateur et orchestre le menu, les transitions, le match, le rendu et les entrées.

Ce n'est pas une preuve que les sous-dossiers Client sont mal organisés. En particulier, `src/client/biomes/` possède déjà une séparation par biome et des utilitaires communs. Aucun déplacement global de ce dossier n'est justifié.

## 2. Dépendances entrantes

Les imports de `application.ts` se répartissent en domaines déjà spécialisés :

| Domaine | Modules appelés |
|---|---|
| Application / simulation | `advance-client-match-frame`, `match-lifecycle`, `core/game`, `core/ai`, `core/perception` |
| Animaux | `create-animal-model`, `animal-presentation` |
| Biomes | constructeurs savanna / prairie / forest / desert, scénarios, présentations, atmosphère |
| Effets | `create-flair-trail`, `create-clash-intro`, caméra shake |
| Audio | `create-match-audio` |
| Entrées | `keyboard-match-input`, `touch-match-input`, `keyboard-bindings` |
| Présentation | `localization`, `read-legacy-preferences`, DOM, HUD, menu et diagnostic |
| Graphismes | `adaptive-render-quality`, renderer Three.js |

L'application orchestre ces modules ; il ne faut pas réimplémenter leurs responsabilités à l'intérieur de nouveaux modules.

## 3. Carte interne

| Zone actuelle | Responsabilités | Couplages principaux |
|---|---|---|
| Imports et éléments DOM (1–186) | composition et résolution des éléments HTML | DOM, modules de tous les domaines |
| Journal et préférences persistées (187–511, 621–648) | diagnostic, lecture des préférences, migration historique, réglages audio/vidéo, langue et raccourcis | DOM, renderer, navigateur, audio, modules de lecture |
| Renderer et composition du biome (512–620) | initialisation WebGL, qualité adaptative, sélection du scénario et construction de la scène | renderer, temps, journal, module biome |
| État de match, sélection et prévisualisation (681–1040) | état applicatif, espèce, rôle, biome, cartes et modèles menu | Core catalog, DOM, modèles, scène |
| Messages, panneaux et transitions (1041–1292) | HUD de menu, démarrage, pause, reprise, retour menu | Application, audio, modèles, scène, DOM |
| HUD et rendu des modèles (1293–1524) | perception affichée, caméra, animations, flair et événements de frame | état Core, Three.js, audio, effets |
| Adaptation des entrées et diagnostics (1525–1590) | fusion des snapshots clavier/tactile, overlay développeur et métriques | adaptateurs clavier/tactile, renderer, état de match |
| Boucle de rendu (1591–1796) | progression simulation, animation, audio, caméra, rendu | presque tous les domaines |
| Réglages et événements de menu (1797–1990) | resize, options, sélection et application des paramètres | DOM, préférences, Application |
| Listeners clavier/tactile et cycle de vie (1991–2137) | pointeurs, clavier, blur, visibilité, pagehide et démarrage | DOM, entrées, renderer, Application, audio |

## 4. Première extraction réalisée

La sélection des espèces compatibles était une règle de présentation pure cachée dans `updateSpeciesOptionsForBiome()` :

- filtrer le catalogue par biome ;
- filtrer par rôle du joueur ;
- donner à l'IA le rôle opposé ;
- préserver l'ordre du catalogue.

Cette logique est maintenant portée par `src/client/biomes/get-match-species-options.ts`. L'application ne fait plus que transmettre le biome et le rôle puis appliquer le résultat aux éléments HTML.

Le test `tests/client/biomes/get-match-species-options.test.ts` couvre les quatre biomes et les deux rôles, y compris l'ordre des espèces. Cette extraction ne change ni le catalogue Core, ni la persistance, ni le gameplay.


## 4 bis. Deuxième extraction réalisée — composition des scènes biome

Le constructeur de scène a été déplacé dans `src/client/biomes/create-biome-scene.ts`.

Le module reçoit le biome, la référence temporelle partagée avec les shaders et, si nécessaire, un scénario précis. Il retourne un objet `BiomeScene` qui regroupe :
- la scène Three.js créée par le constructeur du biome ;
- le scénario exact utilisé par cette scène ;
- les particules d'atmosphère ajoutées à cette scène ;
- la configuration nécessaire à leur mise à jour.

L'orchestrateur conserve la responsabilité des effets de bord propres à l'application : mise à jour des attributs de diagnostic du canvas, mesure de durée et remplacement de la scène active. Il possède maintenant une seule référence `currentBiomeScene` pour retrouver le scénario, l'atmosphère et sa configuration, au lieu de plusieurs variables mutables indépendantes.

Les quatre constructeurs d'environnement, leurs présentations, leurs scénarios, les paramètres de l'atmosphère et la référence `biomeWindTime` sont transmis sans changement de valeurs. Les trois chemins de reconstruction (changement de biome, démarrage d'une partie, retour au menu) passent par le même remplacement de scène.

Le test `tests/client/biomes/create-biome-scene.test.ts` vérifie les quatre associations biome/scénario, l'ajout de l'atmosphère, le scénario personnalisé et le rejet d'un scénario d'un autre biome. Les scènes de test libèrent leurs géométries et matériaux.

Cette extraction ne déplace aucune règle de gameplay et ne modifie aucun constructeur d'environnement. Elle rend explicite la propriété des ressources associées à une scène ; la validation visuelle des transitions reste nécessaire.


## 4 ter. Troisième extraction réalisée — fusion des entrées clavier et tactiles

La fonction locale `createInputSnapshot()` ne gérait pas des événements navigateur : elle combinait deux objets déjà normalisés par les adaptateurs `KeyboardMatchInput` et `TouchMatchInput`. Cette composition pure est maintenant isolée dans `src/client/combine-match-input-snapshots.ts`.

Le comportement conservé est explicite :
- additionner les vecteurs de déplacement clavier et tactile ;
- normaliser le vecteur uniquement si sa longueur dépasse 1 ;
- activer la course si l'une des deux sources la demande ;
- donner priorité à l'action ponctuelle clavier si les deux sources en ont une en attente ;
- fusionner les demandes de cri et de flair par OU logique.

L'application reste propriétaire de la caméra et demande toujours un snapshot à chaque adaptateur avec le même `cameraYaw`. Le nouveau module ne connaît ni le DOM, ni les classes concrètes d'entrée, ni le cycle de simulation.

Le test `tests/client/combine-match-input-snapshots.test.ts` couvre la somme et la normalisation des mouvements, la course, la priorité des actions, le transfert d'une action tactile et l'absence de mutation des snapshots d'origine. Aucun seuil, mapping clavier, paramètre de joystick ou comportement de simulation n'a été changé.


## 4 quater. Quatrième extraction réalisée — lecture des préférences historiques

Le prototype conserve ses préférences dans la clé `instinct`. Avant cette extraction, plusieurs lecteurs de `application.ts` reparsaient indépendamment ce même JSON pour récupérer la langue, les raccourcis, le volume, la sensibilité, la difficulté et les réglages graphiques.

La lecture est maintenant centralisée dans `src/client/read-legacy-preferences.ts`. L'application lui fournit une fonction de lecture afin que le module reste indépendant de `localStorage` et puisse aussi traiter une exception d'accès au stockage. Le résultat est chargé une fois au démarrage puis réutilisé par les lecteurs existants.

Le test `tests/client/read-legacy-preferences.test.ts` couvre l'objet historique valide, l'absence de valeur, le JSON invalide, les valeurs JSON qui ne sont pas des objets et l'échec de lecture du stockage.

Cette extraction ne déplace pas l'application des préférences : le renderer, l'audio, les éléments DOM et les écritures des nouvelles clés restent sous la responsabilité de `application.ts`. Elle ne change pas non plus le périmètre du bouton de réinitialisation. Les tests navigateur existants continuent de couvrir l'import des anciennes valeurs et la réinitialisation sélective.


## 4 quinquies. Cinquième extraction réalisée — lecture de la sélection persistée

La lecture de la sélection du joueur et de l'adversaire était locale à `application.ts` et mélangeait trois responsabilités : accès à `localStorage`, parsing JSON et validation des identifiants d'espèces contre le catalogue.

La fonction `readMatchSelection` est maintenant isolée dans `src/client/read-match-selection.ts`. Elle reçoit un lecteur de stockage et un prédicat de validation des espèces. Le module ne connaît donc ni le navigateur ni le catalogue concret ; l'application lui fournit ces deux dépendances à la frontière.

Le test `tests/client/read-match-selection.test.ts` couvre une sélection valide, le rôle inconnu, les espèces inconnues ou mal typées, les valeurs absentes/non objet, le JSON invalide et l'échec d'accès au stockage.

La règle de repli reste identique : rôle `prey` par défaut, espèces omises lorsqu'elles ne sont pas reconnues. La persistance, le catalogue, les options affichées et les transitions de match ne sont pas déplacés ni modifiés.


## 4 sexies. Sixième extraction réalisée — migration de la difficulté

La lecture de la difficulté mélangeait l'accès au stockage récent et la conversion de l'ancienne préférence numérique `diff`. Cette règle est maintenant isolée dans `src/client/read-match-difficulty.ts` ; le module reçoit un lecteur de la valeur actuelle et la valeur historique déjà lue.

La priorité est conservée à l'identique :
- `easy`, `normal` ou `hard` enregistrés sont prioritaires ;
- si la valeur actuelle est absente ou invalide, une ancienne valeur inférieure ou égale à 0,85 donne `easy`, une valeur supérieure ou égale à 1,12 donne `hard`, sinon `normal` ;
- si la lecture du stockage récent déclenche une exception, le résultat reste directement `normal`, sans migration.

Le type `MatchDifficulty` est exporté par ce module et réutilisé par l'application. Le test `tests/client/read-match-difficulty.test.ts` vérifie les trois valeurs récentes, les deux seuils inclusifs, les intervalles intermédiaires, l'absence/invalidité de la valeur actuelle et l'exception de stockage.

Aucun contrôle DOM, réglage IA en cours de partie, seuil de difficulté ou comportement de simulation n'a été modifié.

## 5. Ordre recommandé pour les extractions suivantes

### A. Préférences Client

La lecture de l'objet historique est isolée. La suite éventuelle devra examiner séparément la normalisation des valeurs et les effets d'application, sans déplacer directement les fonctions `apply...` qui modifient le renderer, l'audio ou les contrôles. Une nouvelle extraction n'est justifiée que si elle isole une règle testable ou réduit réellement les dépendances.

### B. Menu et sélection

Séparer calculs de présentation et rendu DOM. Le module doit recevoir des données déjà validées et ne pas devenir propriétaire du catalogue Core. Les modèles de prévisualisation restent gérés par un propriétaire de scène explicite.

### C. Cycle de vie du match côté Client

Clarifier le propriétaire des transitions entre menu, introduction, match et retour menu. Le module Client doit appeler Application et ne pas dupliquer ses règles de statut.

### D. Entrées et listeners navigateur

Les adaptateurs clavier et tactile existent déjà. Le futur module doit uniquement attacher/détacher les listeners et convertir les événements en commandes ; ne pas déplacer les règles de simulation.

### E. Diagnostics

Le journal, la vignette et l'overlay développeur sont isolables, mais ils lisent renderer, modèle, état du match et langue. Les extraire après définition de dépendances explicites, sans accès global caché.

### F. Boucle d'animation

Dernière étape seulement. Elle coordonne simulation, audio, caméra, animations et rendu ; la déplacer trop tôt créerait une abstraction artificielle plutôt qu'une séparation.

## 6. Invariants de refactorisation

- ne pas modifier la configuration Playwright ;
- ne pas changer les seuils gameplay ou l'ordre des règles ;
- ne pas changer le choix des espèces ou leur ordre d'affichage ;
- ne pas casser la conservation des UUID des modèles entre menu et match ;
- conserver le scénario partagé entre Core et décor ;
- ne pas mettre en cache une scène biome complète ;
- chaque extraction doit être testée avant de passer à la suivante ;
- aucun fichier créé uniquement pour réduire le nombre de lignes.

## 7. Décision

Le prochain lot ne doit pas être un découpage massif de `application.ts`. Continuer par une responsabilité pure et testable, puis une seule frontière DOM/renderer à la fois. Si une extraction ne réduit pas le couplage ou ne permet pas de tester une règle isolément, ne pas la faire.


## 4 septies. Septième extraction — lecture des préférences graphiques

Les lectures persistées de la qualité de rendu, de l'ambiance et des ombres sont regroupées dans `src/client/read-graphics-preferences.ts`. Elles partagent le même domaine fonctionnel (préférences graphiques), mais conservent leurs règles de migration distinctes.

Le module reçoit des fonctions de lecture plutôt que d'accéder directement à `localStorage` ou à l'objet historique. Les fonctions d'application restent dans `application.ts`, car elles modifient respectivement les contrôles, le renderer et la scène.

Les replis sont volontairement différents et préservés :
- qualité : valeur actuelle valide, sinon ancienne valeur valide, sinon `auto` ; une exception de stockage donne directement `auto` sans lire l'ancienne valeur ;
- ambiance : valeur actuelle valide, sinon ancienne valeur (`dusk`/`night`, toute autre valeur donnant `day`) ; une exception de stockage donne directement `day` sans migration ;
- ombres : valeur actuelle valide, sinon ancienne valeur numérique avec seuil inclusif de `0.5` ; cette migration reste appliquée même si la lecture actuelle déclenche une exception.

Le test `tests/client/read-graphics-preferences.test.ts` couvre les priorités, valeurs absentes/invalides, seuils et exceptions de stockage, y compris le fait de ne pas consulter inutilement les anciennes valeurs. Aucun réglage visuel ni effet runtime n'a été déplacé.


## 4 octies. Huitième extraction — lecture des raccourcis clavier persistés

La lecture des raccourcis enregistrés est maintenant portée par `readKeyboardBindingsPreference` dans le module de domaine existant `src/client/keyboard-bindings.ts`. Aucun nouveau fichier n'est nécessaire : validation, normalisation, import du format historique et chargement des préférences relèvent tous du domaine des raccourcis.

Le comportement est préservé précisément :
- une valeur JSON persistée non nulle est normalisée et prioritaire ;
- une valeur absente, un JSON invalide ou une exception de stockage déclenche le repli vers les préférences historiques ;
- un JSON valide mais incomplet ou non conforme est normalisé en raccourcis par défaut, sans basculer vers l'ancien format.

Le test existant `tests/client/keyboard-bindings.test.ts` couvre désormais ces chemins. La gestion des événements clavier, l'affichage des touches et la sauvegarde restent dans `application.ts`.


## 4 nonies. Neuvième extraction — calcul des notes des fiches animales

Les quatre notes visibles sur les fiches de sélection (vitesse, endurance, perception et discrétion) étaient calculées directement dans `application.ts`. Les formules sont maintenant regroupées dans `getAnimalStatRatings`, au sein du module existant `src/client/animals/animal-presentation.ts`, qui porte déjà les données de présentation propres aux espèces et la note de discrétion.

Le module retourne les quatre notes bornées entre 1 et 5. Les formules et constantes historiques sont inchangées : vitesse divisée par 4,2 ; endurance calculée avec 40 divisé par la consommation ; perception avec la portée visuelle divisée par 18 ; discrétion selon la formule existante fondée sur la hauteur des yeux.

`application.ts` conserve uniquement la mise à jour des éléments DOM et leur rendu. Le test `tests/client/animals/animal-presentation.test.ts` vérifie les quatre valeurs pour toutes les espèces du catalogue, en s'appuyant sur les mêmes données Core. Aucun attribut du catalogue, paramètre de gameplay ou rendu visuel n'est modifié.
