# Audit 05 — Carte des responsabilités du applicatione Client

Date de lecture : 27 décembre 2026.
Fichier étudié : `src/client/application.ts` (environ 2 316 lignes avant la première extraction).
Portée : audit statique des imports, fonctions, états partagés et points d'entrée. Ce document ne prétend pas mesurer les performances runtime.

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
| Présentation | `localization`, DOM, HUD, menu et diagnostic |
| Graphismes | `adaptive-render-quality`, renderer Three.js |

Le applicatione orchestre ces modules ; il ne faut pas réimplémenter leurs responsabilités à l'intérieur de nouveaux modules.

## 3. Carte interne

| Zone approximative avant extraction | Responsabilités | Couplages principaux |
|---|---|---|
| Imports et éléments DOM (1–180) | composition et résolution des éléments HTML | DOM, modules de tous les domaines |
| Préférences et diagnostics (180–622) | localStorage, langue, raccourcis, réglages audio/vidéo, journal, vignette | DOM, renderer, navigateur, audio |
| Construction de scène (623–732) | sélection scénario, constructeur biome, atmosphère, métriques de création | renderer, temps, journal, présentations et scénarios |
| Sélection et prévisualisation (786–1157) | espèce, rôle, biome, cartes et modèles menu | Core catalog, DOM, modèles, scène |
| Interface et transitions (1158–1415) | messages, panneaux, démarrage, pause, reprise, retour menu | Application, audio, modèles, scène, DOM |
| HUD et rendu (1416–1647) | caméra, modèles, flair, HUD, événements de frame | état Core, Three.js, audio, effets |
| Entrées et diagnostics (1648–1747) | snapshot d'entrée, overlay développeur et métriques | clavier/tactile, renderer, état de match |
| Boucle de rendu (1748–1955) | progression simulation, animation, audio, caméra, rendu | presque tous les domaines |
| Événements et cycle de vie navigateur (1956–fin) | listeners DOM/window, clavier, pointeurs, resize, pagehide, démarrage | DOM, entrées, renderer, Application, audio |

Les numéros de ligne sont indicatifs et correspondent à la lecture initiale ; ils changent à chaque extraction.

## 4. Première extraction réalisée

La sélection des espèces compatibles était une règle de présentation pure cachée dans `updateSpeciesOptionsForBiome()` :

- filtrer le catalogue par biome ;
- filtrer par rôle du joueur ;
- donner à l'IA le rôle opposé ;
- préserver l'ordre du catalogue.

Cette logique est maintenant portée par `src/client/biomes/get-match-species-options.ts`. Le applicatione ne fait plus que transmettre le biome et le rôle puis appliquer le résultat aux éléments HTML.

Le test `tests/client/biomes/get-match-species-options.test.ts` couvre les quatre biomes et les deux rôles, y compris l'ordre des espèces. Cette extraction ne change ni le catalogue Core, ni la persistance, ni le gameplay.

## 5. Ordre recommandé pour les extractions suivantes

### A. Préférences Client

Candidat : regrouper lecture/validation/persistance des préférences en gardant les adaptateurs DOM et renderer à la frontière. Ne pas déplacer directement toutes les fonctions `apply...` : certaines modifient le renderer, l'audio ou les contrôles. Première étape : séparer les fonctions pures de normalisation/lecture et tester les valeurs limites.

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
