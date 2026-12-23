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

Un rapport annuel du CAC 40 fait plusieurs centaines de pages. Y retrouver un chiffre prend du temps, et un chatbot généraliste peut inventer une réponse qui a l'air vraie. Je voulais un outil qui retrouve le bon passage, donne sa page, et dise « je ne sais pas » quand la réponse n'est pas dans le document.

## Ce que j'ai fait

J'ai travaillé sur le Document d'enregistrement universel 2025 de Bouygues, découpé en 4 351 passages. Tout tient en six notebooks :

1. découpage du PDF en passages ;
2. embeddings multilingues (sentence-transformers) et base vectorielle ;
3. recherche sémantique, recherche par mots-clés (BM25) et recherche hybride, fusionnées par RRF ;
4. génération par Claude, avec citation des pages et la consigne de ne pas répondre sans source ;
5. et 6. évaluation sur un jeu de questions que j'ai écrit.

Claude a écrit l'essentiel du code. J'ai fixé l'objectif, choisi le document, tout exécuté sur ma machine avec de vraies données et la vraie API, et cherché d'où venaient les erreurs. Le code est publié sous forme de cours en huit notebooks, que tout le monde peut refaire.

## Comment je l'ai évalué

J'ai écrit 58 questions dont la réponse est vérifiée dans le rapport : chiffres clés, valeurs lues dans des tableaux, questions par métier, paraphrases, petits calculs, et 4 questions dont la réponse n'est pas dans le document.

Avant de toucher aux réglages, j'ai regardé chaque échec : soit le bon passage n'avait pas été retrouvé, soit il l'avait été mais mal utilisé. Presque tous venaient de la recherche, pas du modèle. J'ai donc travaillé là-dessus.

## Ce que ça a changé

| Étape | Bonnes réponses |
| --- | --- |
| Premier essai, 4 passages récupérés | 38 sur 58 |
| 10 passages récupérés | 47 sur 58 |
| Outil de mesure corrigé | 49 sur 58 |

- Le gain de 4 à 10 passages, je l'avais prédit question par question avant de le mesurer.
- Sur les 4 questions sans réponse, le système dit bien qu'il ne sait pas. Il n'a rien inventé.
- Ajouter le titre de section à chaque passage aide aussi la recherche : avec 4 passages, le bon passage est retrouvé pour 40 questions au lieu de 35. Ce compte porte sur 54 questions, car les 4 questions sans réponse dans le rapport n’ont pas de bon passage à retrouver.

## Pour aller plus loin

Deux notebooks supplémentaires, exécutés sur des données fictives, montrent ce qu'il faudrait pour s'en servir en entreprise : le passage à l'échelle (index IVF et HNSW, compression int8 et PQ, FAISS) et la sécurité (droits d'accès, données personnelles, injection de consignes, avec une démonstration où un faux document tente d'imposer un faux dividende).

Le rapport analysé est disponible sur le site officiel de Bouygues.
