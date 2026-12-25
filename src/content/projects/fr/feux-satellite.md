---
title: "Feux détectés par satellite en France et en Australie"
summary: "Un tableau de bord public des feux en France et en Australie, mis à jour chaque jour à partir des satellites de la NASA, avec une prévision du risque par département ou par région."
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

Je voulais répondre à trois questions avec des données ouvertes : quelles régions françaises brûlent le plus, si la saison des feux commence plus tôt, et quelle part des feux déclarés les satellites voient vraiment.

La NASA publie chaque jour les points chauds vus par ses satellites (FIRMS). Mais un point chaud n'est pas forcément un feu : une aciérie chauffe tous les jours au même endroit. Et le nombre de détections dépend du nombre de satellites en orbite.

## Ce que j'ai fait

Chaque matin, un programme récupère les nouvelles détections, les nettoie avec DuckDB et dbt, les contrôle, puis met à jour un tableau de bord public. Dagster orchestre les étapes et GitHub Actions les lance, sans serveur et pour 0 €.

L'historique remonte à novembre 2000. Je l'ai croisé avec les feux déclarés aux pompiers (BDIFF), la météo (Open-Meteo), l'occupation du sol (Corine Land Cover) et le registre des sites industriels (IREP).

J'ai ensuite ajouté l'Australie, au choix dans un menu : 10,5 millions de détections depuis avril 2018 et 57 régions. Un satellite géostationnaire, Himawari-9, y suit aussi les grands feux au fil des heures. Le programme est le même pour les deux pays, mais chacun a son exécution : une panne en Australie ne bloque pas la France.

## Trois choix qui comptent

- **Ne rien publier en cas de doute.** Plus de 160 contrôles passent avant chaque mise en ligne. Si un seul échoue, ou si un chiffre clé baisse de plus de 1 % par rapport à la veille, la version précédente reste en place. Dès le premier lancement sur GitHub Actions, une erreur de chemin a tout arrêté : rien n'a été publié.
- **Signaler plutôt que supprimer.** Les détections douteuses restent dans la base, avec une étiquette. Sur 26 ans, 60 % des points chauds en France viennent de sites industriels. Une fois écartés, la Nouvelle-Aquitaine et l'Occitanie passent devant la Provence et les Hauts-de-France.
- **Ne pas confondre les feux et les satellites.** Avec un seuil unique, on passait de 20 grands feux par an avant 2012 à 90 après, seulement parce que les nouveaux satellites voient mieux. Avec un seuil par satellite : 20,1 et 20,4.

## Ce que montrent les données

- **Les satellites voient les grands feux, pas les petits.** Ils repèrent 86,5 % des feux déclarés de 100 ha et plus, contre 6 % de ceux de moins de 1 ha.
- **La saison des feux ne commence pas nettement plus tôt en France.** Sans les brûlages agricoles, elle démarre d'habitude vers le 1er juillet en 2001-2013 et vers le 30 juin en 2014-2026. Avec ces brûlages, certaines régions semblent avancer de 17 jours par décennie : le site les retire donc du calcul. C'est une description, pas un test statistique.
- **Le risque de grand feu se prévoit en partie.** Un modèle note chaque département pour aujourd'hui et les 15 jours suivants. Testé uniquement sur des années qu'il n'avait pas vues, il place 81 % des départs dans les 5 % de jours les plus risqués, contre 54 % pour une simple moyenne par mois et par département (AUC de 0,965 contre 0,846, sur 70 départs). Il classe bien les jours, mais ses probabilités restent imparfaites : environ 1,3 fois trop fortes aux niveaux élevés, 1,9 fois trop faibles aux niveaux bas. Le site l'affiche.

## Comment je l'ai vérifié

Plus de 250 tests automatiques tournent à chaque modification. J'ai aussi contrôlé à la main les cas importants : les sites industriels écartés, un par un, et le rapprochement avec les feux déclarés, essayé à 0, 2 et 5 km. Pendant les incendies de Gironde de 2022, le filtre industriel écarte à tort environ 9 % des détections. J'ai gardé cette limite et je l'ai notée.

## Comment je l'ai construit

Claude Code a écrit l'essentiel du code, sous ma direction. J'ai choisi les questions et les sources, fixé les règles de qualité, vérifié les résultats sur les vraies données et tranché. Chaque décision et chaque erreur est notée dans le [journal du projet](https://github.com/spoof1052/feux-pipeline/blob/main/JOURNAL.md), et la méthode complète est dans le [README](https://github.com/spoof1052/feux-pipeline#readme).

## Ce que j'en retiens

- **Les données brutes trompent.** Les croiser avec un registre public a plus apporté que tous mes réglages de seuil.
- **Un modèle doit battre une référence, pas zéro.** Les jours secs sont aussi des jours d'été : sans comparaison, un bon score n'aurait rien prouvé.
- **Une source peut s'arrêter sans prévenir.** Un satellite a cessé d'être traité, et l'API renvoyait simplement zéro ligne. Depuis, un contrôle compare chaque capteur aux autres.
- **Un trou dans les données peut créer de faux feux.** En Australie, le satellite s'est tu quelques jours en 2023 et 2024. À son retour, des feux déjà en cours passaient pour des nouveaux : 59 grands départs comptés le 1er octobre 2023, 26 après correction.
