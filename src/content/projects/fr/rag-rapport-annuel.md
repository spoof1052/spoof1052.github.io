---
title: "Un RAG mesuré sur un rapport annuel du CAC 40"
summary: "Retrouver un chiffre précis dans des centaines de pages, et savoir dire quand la réponse n'y est pas."
period: "Juillet 2026"
context: "Projet perso, seul, avec Claude comme assistant de code"
stack: ["Python", "Jupyter", "sentence-transformers", "BM25", "API Claude", "FAISS"]
kind: data
order: 2
featured: true
diagram: rag
repo: https://github.com/spoof1052/cours-rag
---

## Le problème

Un rapport annuel du CAC 40 fait plusieurs centaines de pages. Y retrouver un chiffre précis prend du temps, et un chatbot généraliste peut inventer une réponse plausible. Je voulais un système qui retrouve le bon passage, cite sa page, et dise « je ne sais pas » quand la réponse n'est pas dans le document.

## Ce que j'ai fait

J'ai appliqué le système au Document d'enregistrement universel 2025 de Bouygues, découpé en 4 351 passages. Le parcours tient en six notebooks :

1. découpage du PDF en passages ;
2. embeddings multilingues (sentence-transformers) et base vectorielle ;
3. recherche sémantique, recherche par mots-clés (BM25) et recherche hybride, fusionnées par RRF ;
4. génération par Claude, avec citation des pages et consigne de s'abstenir sans source ;
5. et 6. évaluation sur un jeu de questions que j'ai écrit.

Claude a écrit l'essentiel du code. J'ai fixé l'objectif, choisi le document, tout exécuté sur ma machine avec de vraies données et la vraie API, et mené le diagnostic. Le code est publié sous forme de cours en huit notebooks, que chacun peut refaire.

## Comment je l'ai évalué

J'ai écrit 58 questions dont la réponse est vérifiée dans le rapport : chiffres clés, valeurs lues dans des tableaux, questions par métier, paraphrases, petits calculs, et 4 questions dont la réponse n'est pas dans le document.

Avant de changer le moindre réglage, j'ai classé chaque échec par cause : le bon passage n'a pas été retrouvé, ou il a été retrouvé mais mal exploité. Cette étape a tout orienté : presque tous les échecs venaient de la recherche, pas du modèle.

## Ce que ça a changé

| Étape | Bonnes réponses |
| --- | --- |
| Premier essai, 4 passages récupérés | 38 sur 58 |
| 10 passages récupérés | 47 sur 58 |
| Outil de mesure corrigé | 49 sur 58 |

- Le gain de 4 à 10 passages, je l'avais prédit question par question avant de le mesurer.
- Le système s'abstient correctement sur les 4 questions sans réponse et n'invente jamais.
- Ajouter le titre de section à chaque passage aide aussi la recherche : avec 4 passages, le bon passage est retrouvé pour 40 questions au lieu de 35. Ce compte porte sur 54 questions, car les 4 questions sans réponse dans le rapport n’ont pas de bon passage à retrouver.

## Pour aller plus loin

Deux notebooks supplémentaires, exécutés sur des données fictives, abordent ce qu'il faudrait pour un vrai déploiement en entreprise : le passage à l'échelle (index IVF et HNSW, compression int8 et PQ, FAISS) et la sécurité (droits d'accès, données personnelles, injection de consignes, avec une démonstration où un faux document tente d'imposer un faux dividende).

Le rapport analysé est disponible sur le site officiel de Bouygues.
