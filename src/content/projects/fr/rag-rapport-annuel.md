---
title: "Un RAG mesuré sur un rapport annuel du CAC 40"
summary: "Retrouver un chiffre précis dans des centaines de pages, sans jamais inventer."
period: "Décembre 2026"
context: "Projet perso, seul, avec Claude comme assistant de code"
stack: ["Python", "Jupyter", "sentence-transformers", "BM25", "API Claude", "FAISS"]
kind: data
order: 1
featured: true
---

## Le problème

Retrouver un chiffre précis dans un rapport annuel de plusieurs centaines de pages, avec une réponse sourcée qui n'invente rien.

## Ce que j'ai fait

J'ai piloté la construction d'un RAG complet en six notebooks, appliqué au Document d'enregistrement universel 2025 de Bouygues, soit 4 351 passages : recherche sémantique, BM25, recherche hybride, puis génération avec citation des pages.

J'ai écrit 58 questions dont les réponses sont vérifiées dans le document : chiffres clés, tableaux, paraphrases, calculs et questions sans réponse. J'ai classé chaque échec par cause avant de toucher un réglage.

Claude a écrit l'essentiel du code. J'ai fixé l'objectif, tout exécuté sur de vraies données avec la vraie API, et mené le diagnostic.

## Ce que ça a changé

- L'exactitude passe de 38/58 à 49/58.
- Récupérer 10 passages au lieu de 4 explique l'essentiel du gain, et je l'avais prédit question par question avant de le mesurer.
- Le système s'abstient correctement 4 fois sur 4 et n'invente jamais de réponse. Les échecs restants viennent tous de la recherche, pas du modèle.
- Ajouter le titre de section à chaque passage fait passer le rappel de 35 à 40 sur 54.

Le rapport analysé est disponible sur le site officiel de Bouygues.
