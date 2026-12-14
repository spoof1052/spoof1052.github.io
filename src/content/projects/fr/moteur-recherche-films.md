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

Construire un vrai pipeline de données de bout en bout : aller chercher des données sur un site public, les stocker, les rendre interrogeables et les montrer dans une interface.

## Ce que nous avons fait

En binôme, et j'ai participé au projet du début à la fin :

- **Collecte** des fiches de films de SensCritique avec Scrapy.
- **Stockage** dans MongoDB, choisi pour sa souplesse avec des fiches de formes variées.
- **Recherche plein texte** avec Elasticsearch, que nous avons choisi d'approfondir plutôt que de peaufiner la carte.
- **Interface web** en Flask, avec HTML, CSS et JavaScript.
- **Deux images Docker** orchestrées par Docker Compose : une pour la collecte, une pour l'application.

## Ce que ça a changé

Tout le pipeline se lance avec `docker-compose up -d`, et une démo animée est dans le README.

## Ce que j'en retiens

Nous avions utilisé Dash sur un projet précédent et voulions essayer autre chose : Flask était simple à prendre en main. La prochaine fois, je testerais Django pour ses protections de sécurité intégrées.
