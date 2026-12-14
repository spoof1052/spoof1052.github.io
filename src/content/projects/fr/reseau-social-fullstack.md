---
title: "Un réseau social de l'API au front"
summary: "Une application complète autour des données, en équipe."
period: "2024 à 2025"
context: "ESIEE Paris, 5e année, cours Fullstack Data, projet en équipe"
stack: ["Python", "FastAPI", "PostgreSQL", "React", "TypeScript", "Docker"]
kind: data
order: 4
repo: https://github.com/titxuancdx/E5-FullStack_application
diagram: reseau
---

## Le problème

Le cours Fullstack Data demandait une application complète autour des données. Nous avons choisi un réseau social : il oblige à gérer des comptes, des contenus, des relations entre utilisateurs et une vraie question de sécurité.

## Ce que nous avons fait

En équipe, nous avons construit les éléments ci-dessous. J'ai participé au projet du début à la fin.

- **Une API REST en FastAPI** pour les quatre objets du réseau (utilisateurs, publications, commentaires, likes), avec authentification HTTP Bearer et jetons JWT.
- **Une base PostgreSQL**, avec des mots de passe hachés et salés.
- **Une interface React en TypeScript** (Vite, PrimeReact, Bootstrap, Axios) : connexion, fil d'actualité paginé, recherche d'utilisateurs, abonnements, publications avec images, likes, commentaires, page de profil modifiable.
- **Un lancement en une commande** avec Docker Compose.

## Ce que ça a changé

L'application tourne de bout en bout en local, et le README documente l'installation, l'architecture et nos choix.

## Ce que j'en retiens

Nous avons noté nos propres limites : images stockées en base64 dans la base, ce qui n'est pas idéal, pas de HTTPS en local, et un jeton de session exposé à une éventuelle faille XSS. Savoir dire ce qu'on améliorerait fait partie du travail.
