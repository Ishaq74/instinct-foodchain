# Architecture — Instinct FoodChain

## 0. Statut du document

Ce document décrit l'architecture réellement en place et distingue les extensions futures. L'arborescence proposée dans les premiers audits était une cible progressive, pas une liste de fichiers à créer intégralement.

**Architecture actuelle observée :** `src/core/`, `src/application/` et `src/client/`. Le Core est branché au pilote ; l'Application gère les états et le pas fixe ; le Client porte Three.js, DOM, contrôles, audio, modèles et biomes. Le détail du point de concentration Client est dans [la carte de pilot.ts](../audit/05-client-pilot-map.md).

Le serveur multijoueur demeure futur. Aucun monorepo, framework UI, ECS complet, Rust/WASM ou service distribué n'est requis aujourd'hui.

## 1. Objectif et analyse

Le but architectural est de préserver le gameplay tout en séparant les règles, le cycle de vie et la présentation. Le nombre de lignes d'un fichier n'est pas à lui seul un problème : le problème apparaît lorsque des responsabilités et des états qui évoluent pour des raisons différentes sont couplés.

La frontière essentielle est le Game Core :
- il possède l'état logique de la partie ;
- il applique les règles ;
- il décide des mouvements, actions, perceptions, décisions IA et résultats ;
- il ne sait pas comment un animal est dessiné ou comment un son est joué.

## 2. Architecture en couches

```text
Joueur
  |
  v
CLIENT (navigateur)
DOM / Three.js / caméra / audio / entrées
  |
  v
APPLICATION
cycle de vie / commandes / horloge fixe
  |
  v
GAME CORE
état / règles / déplacement / perception / IA
  |
  +----> réutilisable plus tard par un serveur autoritaire
```

### Game Core — implémenté

Possède les définitions gameplay, l'état de match, les zones et le refuge sous forme de données, les mouvements, endurance, faim, perception, vent, actions, IA et conditions de victoire.

Ne possède pas THREE.Mesh, THREE.Scene, DOM, localStorage, AudioContext, événements clavier/tactiles ou horloges de rendu.

### Application — implémentée

Possède le cycle de vie de partie, les commandes, l'horloge fixe et l'orchestration des ticks. Les statuts sont explicites : menu, playing, paused et finished. Application ne redéfinit pas les règles détaillées du Core.

### Client — implémenté, orchestration à clarifier

Possède l'initialisation Three.js, les scènes, renderer, caméra, modèles, animations, biomes, entrées clavier/tactiles, DOM, HUD, audio, effets et préférences.

Le point d'entrée `src/client/pilot.ts` concentre encore une partie importante de cette orchestration. Son découpage doit être progressif et guidé par les dépendances ; voir la carte dédiée.

### Server — futur

Le serveur autoritaire, matchmaking, sessions et synchronisation sont hors du périmètre actuel. Le Core est conçu pour rester réutilisable, mais aucun protocole réseau ou service serveur n'est à installer avant le chantier multijoueur.

## 3. Concepts et contrats

- **État de simulation** : données gameplay sans objets de présentation.
- **Commande** : intention du joueur transmise à Application/Core.
- **Tick fixe** : pas de simulation constant, indépendant de la fréquence de rendu.
- **Source aléatoire injectable** : le Core reçoit son hasard au lieu d'appeler un global incontrôlé.
- **Adaptateur Client** : traduit événements physiques et états de simulation en rendu, sons et interface.
- **Scénario de biome** : données partagées entre règles de camouflage/refuge et présentation du décor.

## 4. Organisation réelle du dépôt

```text
src/
├── core/
│   ├── ai/
│   ├── data/
│   ├── game/
│   ├── math/
│   ├── movement/
│   ├── perception/
│   └── types/
├── application/
└── client/
    ├── animals/
    ├── audio/
    ├── biomes/
    ├── camera/
    ├── effects/
    ├── graphics/
    └── pilot.ts
```

Les biomes sont déjà rangés sous `src/client/biomes/`, avec des dossiers savanna, prairie, forest et desert et des utilitaires communs. Cette organisation est cohérente avec les responsabilités actuelles ; ne pas la réorganiser sans défaut concret.

## 5. Principes d'implémentation

1. Un module doit posséder une responsabilité et un état clairement identifiables.
2. Une extraction ne doit pas seulement déplacer des dépendances globales dans un nouveau fichier.
3. Les frontières Core/Application/Client doivent rester explicites.
4. Les ressources Three.js ont un propriétaire et un cycle de destruction clair.
5. Les données de scénario utilisées par le gameplay et le décor doivent rester cohérentes.
6. Aucun cache de scène complète avant séparation et mesure des éléments statiques/dynamiques.
7. Aucun nouveau package sans besoin fonctionnel et utilité expliquée.

## 6. Qualité, tests et performance

Vitest couvre Core, Application et modules Client ; Playwright couvre les parcours navigateur. TypeScript strict est configuré. Le typecheck et une CI sont ajoutés dans la branche d'audit.

Mesurer CPU/GPU, temps de construction, transitions et allocations avant d'optimiser. Conserver la configuration Playwright séquentielle tant que les tests n'ont pas démontré qu'un changement est sûr.

## 7. Évolutions futures

Le découpage de `pilot.ts`, la validation de parité complète, le profilage, puis le basculement éventuel de l'entrée principale sont les étapes restantes. Le serveur multijoueur est un chantier distinct.