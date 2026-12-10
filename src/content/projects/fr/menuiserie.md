---
title: "Menuiserie : deux meubles sur mesure"
summary: "Un range-bûches construit et une bibliothèque pivotante en projet, conçus à partir de mesures réelles et vérifiés avant de couper."
period: "Novembre 2026"
context: "Projets perso, menuiserie"
stack: ["Python", "Conception paramétrique", "Sapin massif", "Règles de visserie"]
kind: perso
order: 8
diagram: bibliotheque
---

Deux meubles conçus pour des espaces contraints, avec la même méthode : mesurer l'existant, tout calculer, et vérifier chaque assemblage contre des règles fixes avant la première coupe.

## Une bibliothèque pivotante sous un plafond en pente

### Le problème

Une bibliothèque qui pivote comme une porte, dans un espace étroit, sous un plafond en pente. Chargée, elle pèse près de 100 kg, et chaque centimètre compte pour qu'elle tourne sans toucher les murs.

### Ce que j'ai fait

J'ai traité le meuble comme un petit projet de données :

- **Relevé.** J'ai mesuré l'espace en détail, dont le profil du plafond en cinq points.
- **Une seule source de vérité.** Toutes les cotes vivent dans un script Python. Le plan, la liste de débit et le guide de fabrication en sont générés, donc une cote modifiée se répercute partout.
- **Géométrie.** J'ai calculé la trajectoire d'ouverture pour choisir la profondeur des étagères.
- **Charges.** J'ai estimé le poids des livres à 20 kg par mètre, vérifié à 25, pour dimensionner le pivot.
- **Contrôles.** Chaque assemblage vissé est vérifié selon des règles fixes : ancrage, marges, diamètre, avant-trou.

### Ce que ça a changé

- Le calcul a évité une erreur : à 35 cm de profondeur, l'étagère aurait heurté le mur en tournant. Elle est limitée à 26,5 cm.
- Les 22 assemblages passent les règles.
- Poids estimé : environ 44 kg à vide et 96 kg chargée, avec 6 mm et 4 mm de marge à l'ouverture.

Ces chiffres sont calculés, pas encore mesurés : la fabrication est la prochaine étape.

## Un range-bûches à côté de la cheminée

### Le problème

Il fallait un endroit près de la cheminée pour ranger le bois de chauffage. Le meuble devait tenir dans un espace contraint, entre une banquette et le manteau de la cheminée, et en suivre les lignes.

### Ce que j'ai fait

- **Relevé.** J'ai mesuré l'emplacement en détail avant de dessiner quoi que ce soit.
- **Conception.** Un meuble en sapin massif de 18 mm, verni, qui reprend les lignes du manteau. Cinq compartiments selon la taille du bois.
- **Débit.** J'ai établi la nomenclature et un plan de découpe dans 4 tablettes du commerce, pour limiter les chutes.
- **Visserie.** J'ai vérifié chaque assemblage avec des règles de menuiserie : profondeur d'ancrage, diamètre de vis par rapport à l'épaisseur du chant, distance entre la pointe et la face opposée. Cette vérification m'a fait corriger plusieurs choix : les taquets, le socle et la fixation au mur.

| Compartiment | Pour quoi |
|---|---|
| Grand | Grosses bûches |
| Moyen | Bûches moyennes |
| Petit | Petit bois |
| Étroit | Brindilles |
| Niche | Allume-feu et accessoires |

### Le résultat

<figure class="photo-pair">
<div><img src="/photos/range-buches-avant.jpg" alt="L’emplacement vide à côté de la cheminée, avant le meuble." width="750" height="1000" loading="lazy" /><span>Avant</span></div>
<div><img src="/photos/range-buches-apres.jpg" alt="Le range-bûches terminé, en sapin verni, avec ses compartiments remplis de bois." width="750" height="1000" loading="lazy" /><span>Après</span></div>
<figcaption>Le meuble suit le manteau de la cheminée et range le bois par taille.</figcaption>
</figure>

- Le meuble est construit et en service, conforme au plan : 91 × 161,4 × 54,5 cm hors tout, 19 repères de pièces.
- Plein, il pèse environ 280 kg, ce qui a guidé le choix du socle et de la fixation.
- Chaque compartiment a trouvé son usage, des grosses bûches aux brindilles.

J’ai rédigé le plan avec l’aide de Claude, et chaque cote vient de mes propres mesures.
