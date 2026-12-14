---
title: "Feux détectés par satellite en France"
summary: "Un pipeline qui publie chaque matin 26 ans de feux détectés par satellite, contrôlés par 161 tests avant toute mise en ligne."
period: "Décembre 2026"
context: "Projet personnel"
stack: ["Python", "DuckDB", "dbt", "Dagster", "scikit-learn", "GitHub Actions", "GitHub Pages", "Cloudflare Workers AI", "GeoParquet", "Plotly", "pytest", "ruff", "mypy"]
repo: "https://github.com/spoof1052/feux-pipeline"
demo: "https://spoof1052.github.io/feux-pipeline/"
demoLabel: "Voir le tableau de bord en ligne"
kind: data
order: 1
diagram: feux
---

## Le problème

Je voulais répondre à trois questions avec des données ouvertes : quelles régions françaises brûlent le plus, si la saison des feux commence plus tôt, et quelle part des feux déclarés les satellites voient vraiment.

La NASA publie chaque jour les points chauds vus par ses satellites (FIRMS), mais deux pièges rendent ces données trompeuses telles quelles : un point chaud n'est pas forcément un feu (une aciérie chauffe tous les jours au même endroit), et le nombre de détections dépend du nombre de satellites en orbite. Il fallait donc une chaîne qui tourne seule chaque jour, sans serveur ni coût, et qui ne publie **jamais** de données fausses.

## Ce que j'ai construit

Chaque matin, un job GitHub Actions orchestré par Dagster récupère les nouvelles détections, les transforme avec DuckDB et dbt, les contrôle, puis publie un tableau de bord statique, un flux d'alertes et cinq couches de données ouvertes en GeoParquet. L'historique couvre novembre 2000 à aujourd'hui, croisé avec les feux déclarés aux pompiers (BDIFF), la météo (Open-Meteo), l'occupation du sol (Corine Land Cover) et le registre des sites industriels (IREP).

## Trois décisions qui comptent

- **Une porte de qualité bloquante.** 161 contrôles dbt passent avant toute publication, plus un contrôle de non-régression : si un stock baisse de plus de 1 % par rapport à la veille, rien n'est publié et la version précédente reste en ligne. Elle a servi dès le premier lancement sur GitHub Actions, qui a échoué sur un chemin relatif sans rien publier.
- **Qualifier plutôt que supprimer.** Les détections douteuses (sites industriels, chaleur persistante, faible confiance) sont gardées et étiquetées. Résultat : 60 % des détections en France sur 26 ans sont des usines, et le classement des régions s'inverse une fois ce filtre appliqué.
- **Mesurer ce qui ne dépend pas de l'instrument.** Je compte des mailles-jours (environ 1 km² en feu un jour donné) plutôt que des détections, et le seuil de « grand feu » est calibré par satellite. Avec un seuil unique, on passait de 20 grands feux par an avant 2012 à 90 après, uniquement parce que VIIRS voit mieux ; avec la calibration, 20,1 et 20,4.

## Ce que les données montrent

- **Les satellites voient les grands feux, pas les petits** : 86,5 % des feux déclarés de 100 ha et plus sont détectés, contre 6 % des feux de moins de 1 ha. J'ai mesuré le taux de coïncidences dues au hasard (dates décalées d'un an) avant de conclure.
- **La saison commence plus tôt dans le nord agricole, pas dans le sud** : environ −17 jours par décennie en Centre-Val de Loire et dans les Hauts-de-France, presque rien en Provence-Alpes-Côte d'Azur. C'est une description, pas un test statistique.
- **Un modèle de risque de grands feux** par département et par jour (gradient boosting, validé année par année sur le passé seulement) bat une référence saisonnière simple : AUC de 0,892 contre 0,740, et les 5 % de jours les plus risqués contiennent 59 % des départs de grands feux.

## Comment je l'ai évalué

245 tests pytest et 161 contrôles dbt lancés par la CI à chaque modification, avec ruff et mypy. J'ai vérifié à la main les cas qui comptent : les sites industriels écartés, nommés un par un ; l'appariement avec les feux déclarés, testé à 0, 2 et 5 km ; le filtre industriel confronté aux feux de Gironde de 2022, où il écarte 9 % de vraies détections, limite que j'ai gardée et documentée. Le rattrapage de 26 ans a chargé 794 772 lignes sans échec, et le pipeline complet tourne en moins de 2 minutes pour 0 €.

## Comment je l'ai fait

Claude Code a écrit l'essentiel du code, sous ma direction, en quelques jours. J'ai choisi les questions et les sources, fixé les règles de qualité, simulé chaque assouplissement avant qu'il soit codé, vérifié les résultats sur les vraies données et tranché chaque arbitrage. Chaque décision et chaque erreur sont notées dans le [journal de bord](https://github.com/spoof1052/feux-pipeline/blob/main/JOURNAL.md), et la méthode complète est dans le [README](https://github.com/spoof1052/feux-pipeline#readme).

## Ce que j'en retiens

- **Les données brutes mentent par défaut.** Croiser avec un référentiel public a plus apporté que n'importe quel réglage de seuil.
- **Un modèle doit battre une référence, pas zéro.** Les jours secs sont aussi des jours d'été : sans comparaison à une moyenne par mois et par département, un bon score n'aurait rien prouvé.
- **Une source peut s'arrêter sans erreur.** Un satellite a cessé d'être traité, et l'API renvoyait simplement zéro ligne. D'où un contrôle « capteur muet » qui compare chaque capteur aux autres.
