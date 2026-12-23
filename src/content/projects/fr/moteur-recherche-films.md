---
title: "Un moteur de recherche de films"
summary: "De la collecte web à la recherche plein texte, en une commande."
period: "Janvier 2024"
context: "ESIEE Paris, projet en équipe"
stack: ["Scrapy", "MongoDB", "Elasticsearch", "Flask", "Docker"]
kind: data
order: 5
repo: https://github.com/titxuancdx/E4-data_engineering_tools
diagram: films
---

## Le problème

Le but était de construire toute la chaîne : récupérer des données sur un site public, les stocker, pouvoir chercher dedans et les afficher dans une interface.

## Ce qu'on a fait

On était deux, et j'ai participé du début à la fin :

- **Collecte** des fiches de films de SensCritique avec Scrapy.
- **Stockage** dans MongoDB, parce que les fiches n'ont pas toutes la même forme.
- **Recherche plein texte** avec Elasticsearch, qu'on a préféré approfondir plutôt que de peaufiner la carte.
- **Interface web** en Flask, avec HTML, CSS et JavaScript.
- **Deux images Docker** orchestrées par Docker Compose : une pour la collecte, une pour l'application.

## Ce que ça a changé

Tout se lance avec `docker-compose up -d`, et le README contient une démo animée.

## Ce que j'en retiens

On connaissait déjà Dash et on voulait essayer autre chose. Flask s'est pris en main facilement. La prochaine fois, j'essaierais Django, pour ses protections de sécurité déjà intégrées.
