# Audit 03 — Cycle de partie, dépendances et risques d'exécution

> **Portée historique :** les sections 1 à 11 décrivent le prototype monolithique d'origine et ses risques au moment de l'audit. Elles ne décrivent pas le runtime actuel du pilote. La section 12 et l'encadré ci-dessous documentent l'évolution du pilote.

## État actuel du pilote (27 décembre 2026)

Le pilote utilise désormais une architecture séparée :
- Core : règles, état, déplacement, perception, IA, timers et victoire ;
- Application : cycle de vie explicite et horloge à pas fixe ;
- Client : DOM, Three.js, caméra, contrôles, audio, effets et biomes.

Le flux de simulation passe par `advanceClientMatchFrame()`, `advanceMatchFixedSteps()`, `advanceMatchState()` et `advanceMatchFrame()`. Les états de partie sont menu, playing, paused et finished. Le hasard Core est injectable ; le hasard visuel des biomes est distinct.

Les réglages du pilote couvrent audio, sensibilité caméra, difficulté, ambiance, exposition, ombres, qualité graphique, langue, raccourcis et mode développeur. La difficulté est transmise à la création du match. Les préférences sont stockées côté Client.

Le renderer et le service audio vivent au niveau du pilote. Les modèles animaux sont réutilisés entre menu et match. Les scènes de biome sont reconstruites ; ne pas les mettre en cache avant séparation des données de scénario et du décor statique.

Le point de concentration actuel est `src/client/pilot.ts` (environ 2 316 lignes), pas `src/client/biomes/`. Voir [Audit 05 — Carte du pilote Client](05-client-pilot-map.md).

---

## 1. Cycle de vie observé dans le prototype historique

Le prototype suit ce cycle :
1. Menu : sélection du biome, du camp joueur et des espèces.
2. Préparation : définitions des espèces sélectionnées injectées dans les données de partie.
3. Démarrage : construction du monde, animaux, refuge, effets et état global.
4. Simulation : boucle Three.js appelle update(dt) tant qu'une partie existe et n'est pas arrêtée.
5. Fin : update() détecte une condition et appelle end().
6. Résultat : affichage des statistiques et du message.
7. Nettoyage différé : après environ 2 secondes, l'état global est remis à null, le HUD est masqué et le menu réapparaît.

Les détails ci-dessous sont des observations historiques du prototype et ne doivent pas être recopiés comme description du pilote.

## 2. Démarrage détaillé historique

La fonction start() du prototype mélangeait sélection des données, création du décor, états animaux, refuge, meshes, caméra, DOM et audio. Le pilote répartit désormais ces responsabilités entre Core, Application et Client, même si le point d'entrée Client reste volumineux.

## 3. Boucle historique

Le prototype faisait avancer la simulation depuis sa boucle de rendu avec un dt borné. Le pilote utilise une horloge fixe indépendante du nombre d'images affichées.

## 4. Pause, reprise et fin historiques

Le prototype surchargeait un indicateur global pour représenter plusieurs statuts. Le pilote utilise désormais des statuts explicites menu / playing / paused / finished.

## 5. Configuration historique

Le prototype regroupait ses préférences dans `localStorage` sous la clé `instinct`. Le pilote utilise des clés Client dédiées, valide les valeurs et importe encore les anciennes préférences utiles.

## 6. Hasard historique

Le prototype mélangeait hasard de gameplay et hasard de présentation. Le pilote injecte le hasard de simulation et sépare le hasard décoratif des biomes.

## 7. Graphe d'appels historique

Les appels du prototype liaient directement gameplay, mesh, son, message, HUD et caméra. Cette description reste utile pour comprendre les risques de migration, mais ne décrit pas les appels du Core actuel.

## 8. Dépendances historiques

Les objets globaux du prototype mélangeaient animaux, refuge, zones de camouflage, caméra, audio, entrée et DOM. Dans le pilote, ces domaines sont répartis entre Core, Application et Client.

## 9. Risques de migration historiques

Les risques principaux étaient l'ordre des règles de victoire, le dt variable, les effets de bord, les états pause/fin confondus, la difficulté appliquée après création et la configuration non validée. Les mécanismes de pas fixe, hasard injectable et statuts explicites sont désormais implémentés ; la parité reste à vérifier.

## 10. Invariants à préserver

- même sélection d'espèce et de camp ;
- mêmes valeurs initiales et séquence aléatoire équivalente ;
- même difficulté sur vitesses normales et sprint de l'IA ;
- même pause/reprise ;
- même ordre des règles de victoire ;
- même résultat de fin et mêmes statistiques à comportement équivalent ;
- distinction entre durée de simulation et durée d'affichage du résultat.

## 11. Vérifications de migration

La vérification ne doit pas être considérée terminée uniquement parce que les modules sont extraits. Comparer les quatre biomes, les espèces, le rendu, les contrôles, les effets et les transitions au prototype.

## 12. Optimisation du cycle menu / partie — première étape implémentée

Le pilote réutilise les deux modèles animaux entre les phases menu et partie :
- au démarrage, le match Core est validé avant la reconstruction du décor ;
- les modèles de prévisualisation sont détachés de l'ancienne scène et ajoutés à la scène de partie ;
- au retour au menu, les modèles de partie sont conservés et rattachés à la nouvelle scène ;
- si une espèce change, seul le modèle devenu obsolète est détruit puis recréé ;
- les UUID sont exposés dans les attributs de diagnostic du canvas et vérifiés par le test E2E.

**Limite volontaire :** la scène biome complète est toujours reconstruite. Refuge, zones de dissimulation et une partie de la végétation dépendent du scénario aléatoire. Un cache complet avant séparation de ces éléments risquerait de désynchroniser le décor et les règles de camouflage.

Aucun nouveau package n'est requis.