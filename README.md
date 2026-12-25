# Instinct: Food Chain Arena

> **Documentation technique et mémoire du projet : [consulter le dossier docs/](docs/README.md).**
>
> Les audits, les règles de gameplay observées, l'architecture cible, le registre des décisions et le plan de validation y sont conservés. Le README ci-dessous décrit la vision produit ; il ne constitue pas une preuve que chaque fonctionnalité est déjà implémentée.

## Le cœur du jeu

- Matchs en ligne asymétriques : un joueur prédateur contre un ou plusieurs joueurs proies.
- Duos de départ : lionne contre gazelle (savane), faucon contre lapin (prairie). Ensuite loup contre cerf, renard contre poule…

- Victoire du prédateur s'il attrape la proie avant la fin du chrono, victoire de la proie si elle survit ou rejoint son terrier ou son troupeau.

Le réalisme

- Chaque animal a ses vraies forces : la lionne a une pointe de vitesse courte et l'embuscade, la gazelle a l'endurance et les zigzags, le faucon le piqué et la vue perçante, le lapin la vitesse et les terriers.
- Une jauge d'endurance et de faim : le prédateur s'épuise s'il rate trop d'attaques.
- Les sens : odorat, ouïe et vue, avec le vent et les hautes herbes qui jouent sur la détection.
- La communication animale : cris d'alerte entre proies, rugissements, marquage du territoire.

## Le multijoueur

- Matchmaking en ligne avec le choix du camp, des salons privés entre potes, plus tard une IA pour jouer seul.
- Progression : niveaux, compétences à débloquer par animal, skins naturels.

| Environnement | Prédateurs | Proies |
| --- | --- | --- |
| Savane | Lionne, guépard, hyène | Gazelle de Thomson, zèbre, gnou, phacochère |
| Prairie | Faucon, renard roux | Lapin de garenne, campagnol, perdrix |
| Forêt | Loup gris, lynx | Cerf, lièvre variable, élan |
| Désert | Fennec, aigle royal | Gerboise, lézard, sauterelle |

- Quatre biomes : savane (herbes hautes, acacias), prairie (herbe, haies), forêt (conifères, sous-bois), désert (dunes, rochers).
