---
title: "Cours de guitare interactif : les 5 box de la pentatonique"
summary: "Une application web qui apprend aux guitaristes débutants à se repérer sur tout le manche, avec le son généré dans le navigateur."
period: "Décembre 2026"
context: "Projet perso, application web pédagogique"
stack: ["HTML", "CSS", "JavaScript", "SVG", "Web Audio API"]
repo: "https://github.com/spoof1052/cours-guitare"
demo: "https://spoof1052.github.io/cours-guitare/"
demoLabel: "Essayer le cours"
kind: perso
order: 10
diagram: guitare
---

## Le problème

Quand on débute à la guitare, le manche ressemble à une grille sans repères. La gamme pentatonique permet de s'y retrouver, mais elle est souvent présentée comme cinq dessins à apprendre par cœur, sans expliquer d'où ils viennent.

## Ce que j'ai fait

Le cours part de ce que tout le monde connaît, do ré mi fa sol la si, et montre qu'en retirant fa et si on obtient les cinq notes de la pentatonique. Ensuite, il présente les 5 positions (« box ») qui couvrent le manche.

- **Un manche interactif**, dessiné en SVG : on choisit une box, on affiche le nom des notes ou les doigts à utiliser, et on l'écoute.
- **13 exercices en tablature**, générés à partir des données des box et accompagnés du son : technique (hammer-on, pull-off, glissés), rythme et mémoire du manche.
- **Deux quiz avec score** : retrouver le nom d'une note sur le manche, et reconnaître une note à l'oreille.
- **Un accompagnement en boucle** (la mineur, sol) avec un tempo réglable, pour improviser.
- **Un programme de progression** sur 4 semaines.

## Côté technique

- HTML, CSS et JavaScript, sans framework et sans dépendance : tout tient dans une seule page.
- Les sons de guitare et d'accompagnement sont synthétisés en temps réel avec la Web Audio API, sans aucun fichier audio.
- Les positions des 5 box sont décrites une seule fois, et le manche, les exercices et les quiz sont construits à partir de ces données.
- L'interface s'adapte au mobile et prend en charge le mode sombre.
