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

Le cours Fullstack Data demandait une application complète autour des données. On a choisi un réseau social, parce qu'il faut y gérer des comptes, des contenus, des relations entre utilisateurs, et prendre la sécurité au sérieux.

## Ce qu'on a fait

C'est un travail d'équipe, et j'y ai participé du début à la fin.

- **Une API REST en FastAPI** pour les quatre objets du réseau (utilisateurs, publications, commentaires, likes), avec authentification HTTP Bearer et jetons JWT.
- **Une base PostgreSQL**, avec des mots de passe hachés et salés.
- **Une interface React en TypeScript** (Vite, PrimeReact, Bootstrap, Axios) : connexion, fil d'actualité paginé, recherche d'utilisateurs, abonnements, publications avec images, likes, commentaires, page de profil modifiable.
- **Un lancement en une commande** avec Docker Compose.

## Ce que ça a changé

L'application tourne de bout en bout en local, et le README explique comment l'installer, comment elle est construite et pourquoi.

## Ce que j'en retiens

Tout n'est pas parfait, et on l'a écrit dans le projet : les images sont stockées en base64 dans la base, il n'y a pas de HTTPS en local, et le jeton de session serait exposé en cas de faille XSS. C'est par là que je commencerais si je le reprenais.
