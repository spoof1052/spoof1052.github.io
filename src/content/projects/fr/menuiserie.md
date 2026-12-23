---
title: "Menuiserie : deux meubles sur mesure"
summary: "Un range-bûches que j'ai construit, et une bibliothèque pivotante encore à l'état de plans."
period: "Novembre 2026"
context: "Projets perso, menuiserie"
stack: ["Python", "Conception paramétrique", "Sapin massif", "Règles de visserie"]
kind: perso
order: 9
diagram: bibliotheque
---

Deux meubles dessinés pour des espaces étroits. Le range-bûches est en place à côté de la cheminée, la bibliothèque attend encore d'être construite.

## Une bibliothèque pivotante sous un plafond en pente

### Le problème

Je veux une bibliothèque qui pivote comme une porte, dans un espace étroit, sous un plafond en pente. Chargée, elle pèserait près de 100 kg, et elle doit tourner sans toucher les murs.

### Ce que j'ai fait

Je l'ai préparée un peu comme un projet de données :

- **Relevé.** J'ai mesuré l'espace en détail, dont le profil du plafond en cinq points.
- **Script.** Toutes les cotes sont dans un script Python, qui génère le plan, la liste de débit et le guide de fabrication. Si je change une cote, tout suit.
- **Géométrie.** J'ai calculé la trajectoire d'ouverture pour choisir la profondeur des étagères.
- **Charges.** J'ai estimé le poids des livres à 20 kg par mètre, vérifié à 25, pour dimensionner le pivot.
- **Contrôles.** Le script vérifie chaque assemblage vissé : ancrage, marges, diamètre, avant-trou.

### Ce que ça a changé

- Le calcul m'a évité une erreur : à 35 cm de profondeur, l'étagère aurait heurté le mur en tournant. Je l'ai limitée à 26,5 cm.
- Les 22 assemblages passent les contrôles.
- Poids estimé : environ 44 kg à vide et 96 kg chargée, avec 6 mm et 4 mm de marge à l'ouverture.

Tout ça reste du calcul : la prochaine étape, c'est de la construire.

## Un range-bûches à côté de la cheminée

### Le problème

Il fallait un endroit près de la cheminée pour ranger le bois. Le meuble devait se glisser entre une banquette et le manteau de la cheminée, et en suivre les lignes.

### Ce que j'ai fait

- **Relevé.** J'ai pris toutes les cotes de l'emplacement.
- **Dessin.** Un meuble en sapin massif de 18 mm, verni, qui reprend les lignes du manteau, avec cinq compartiments selon la taille du bois.
- **Débit.** J'ai listé les pièces et prévu la découpe dans 4 tablettes du commerce, pour limiter les chutes.
- **Visserie.** J'ai vérifié chaque assemblage avec des règles de menuiserie : profondeur d'ancrage, diamètre de vis par rapport à l'épaisseur du chant, distance entre la pointe et la face opposée. Ça m'a fait revoir les taquets, le socle et la fixation au mur.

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

- Le meuble est construit, il sert, et il est conforme au plan : 91 × 161,4 × 54,5 cm hors tout, 19 repères de pièces.
- Plein, il pèse environ 280 kg, ce qui a guidé le choix du socle et de la fixation.
- Chaque compartiment sert, des grosses bûches aux brindilles.

J’ai rédigé le plan avec l’aide de Claude, et chaque cote vient de mes propres mesures.
