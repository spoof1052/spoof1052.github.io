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

Quand on débute à la guitare, on se perd vite sur le manche. La gamme pentatonique aide à s'y retrouver, mais on la présente souvent comme cinq dessins à apprendre par cœur, sans dire d'où ils viennent.

## Ce que j'ai fait

Le cours part de ce que tout le monde connaît, do ré mi fa sol la si, et montre qu'en retirant fa et si, on obtient les cinq notes de la pentatonique. Il présente ensuite les 5 positions (« box ») qui couvrent le manche.

- **Un manche interactif**, dessiné en SVG : on choisit une box, on affiche le nom des notes ou les doigts à utiliser, et on l'écoute.
- **13 exercices en tablature**, générés à partir des données des box et accompagnés du son : technique (hammer-on, pull-off, glissés), rythme et mémoire du manche.
- **Deux quiz avec score** : retrouver le nom d'une note sur le manche, et reconnaître une note à l'oreille.
- **Un accompagnement en boucle** (la mineur, sol) avec un tempo réglable, pour improviser.
- **Un programme de progression** sur 4 semaines.

## Côté technique

- Tout tient dans une seule page en HTML, CSS et JavaScript, sans framework ni dépendance.
- Il n'y a aucun fichier audio : la guitare et l'accompagnement sont synthétisés en direct avec la Web Audio API.
- Les 5 box sont décrites une seule fois. Le manche, les exercices et les quiz sont construits à partir de là.
- Le cours marche aussi sur téléphone et en mode sombre.
