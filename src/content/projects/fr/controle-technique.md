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

Le prix d'un contrôle technique varie beaucoup d'un garage à l'autre. Je voulais savoir où il est le plus cher en France.

## Ce que j'ai fait

Le code est découpé en trois parties, pour changer une étape sans toucher aux autres :

1. **Téléchargement** des tarifs publiés sur le site du gouvernement, avec Selenium ;
2. **Traitement** des données : prix moyen par département et par type de véhicule ;
3. **Tableau de bord** interactif : une carte des prix moyens, avec des filtres par région, département et type de véhicule.

J'ai fait le même tableau de bord deux fois, en Python avec Dash puis [en R](https://github.com/titxuancdx/dashboard_R_technical_check), pour comparer les deux.

## Ce que ça a montré

En novembre 2023, les zones les plus peuplées, comme Paris, Rennes ou la Côte d'Azur, étaient au-dessus de la moyenne. Plus surprenant : les départements d'Auvergne-Rhône-Alpes étaient chers aussi. Les tarifs sont récupérés à chaque lancement, donc la carte se met à jour toute seule.
