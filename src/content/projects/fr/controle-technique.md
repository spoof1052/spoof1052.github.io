---
title: "Le prix du contrôle technique en France"
summary: "Une carte des tarifs par département, en Python puis en R."
period: "Novembre 2023"
context: "ESIEE Paris"
stack: ["Python", "Dash", "R", "Pandas"]
kind: data
order: 7
repo: https://github.com/titxuancdx/dashboard_python_technical_check
---

## Le problème

Le prix d'un contrôle technique varie beaucoup d'un garage à l'autre. Où est-il le plus cher en France, et qu'est-ce que la carte raconte ?

## Ce que j'ai fait

J'ai découpé le code en trois modules indépendants, pour pouvoir changer une étape sans toucher aux autres :

1. **Téléchargement** des tarifs publiés sur le site du gouvernement, avec Selenium ;
2. **Traitement** des données : prix moyen par département et par type de véhicule ;
3. **Dashboard** interactif : carte choroplèthe des prix moyens, filtres par région, département et type de véhicule.

J'ai construit le même dashboard deux fois, en Python avec Dash puis [en R](https://github.com/titxuancdx/dashboard_R_technical_check), pour comparer les deux écosystèmes.

## Ce que ça a montré

À la date de l'analyse (novembre 2023), les zones les plus peuplées, comme Paris, Rennes ou la Côte d'Azur, sont au-dessus de la moyenne, et les départements d'Auvergne-Rhône-Alpes sont étonnamment chers. Les données étant récupérées en direct, la carte se met à jour à chaque lancement.
