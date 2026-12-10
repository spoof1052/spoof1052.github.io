---
title: "Une bibliothèque pivotante sous un plafond en pente"
summary: "Un seul script Python pour toutes les cotes, vérifiées avant de couper."
period: "Conception terminée en novembre 2026"
context: "Projet perso, menuiserie"
stack: ["Python", "Conception paramétrique"]
kind: perso
order: 8
diagram: bibliotheque
---

## Le problème

Une bibliothèque qui pivote comme une porte, dans un espace étroit, sous un plafond en pente. Chargée, elle pèse près de 100 kg, et chaque centimètre compte pour qu'elle tourne sans toucher les murs.

## Ce que j'ai fait

J'ai traité le meuble comme un petit projet de données :

- **Relevé.** J'ai mesuré l'espace en détail, dont le profil du plafond en cinq points.
- **Une seule source de vérité.** Toutes les cotes vivent dans un script Python. Le plan, la liste de débit et le guide de fabrication en sont générés, donc une cote modifiée se répercute partout.
- **Géométrie.** J'ai calculé la trajectoire d'ouverture pour choisir la profondeur des étagères.
- **Charges.** J'ai estimé le poids des livres à 20 kg par mètre, vérifié à 25, pour dimensionner le pivot.
- **Contrôles.** Chaque assemblage vissé est vérifié selon des règles fixes : ancrage, marges, diamètre, avant-trou.

## Ce que ça a changé

- Le calcul a évité une erreur : à 35 cm de profondeur, l'étagère aurait heurté le mur en tournant. Elle est limitée à 26,5 cm.
- Les 22 assemblages passent les règles.
- Poids estimé : environ 44 kg à vide et 96 kg chargée, avec 6 mm et 4 mm de marge à l'ouverture.

Ces chiffres sont calculés, pas encore mesurés : la fabrication est la prochaine étape.
