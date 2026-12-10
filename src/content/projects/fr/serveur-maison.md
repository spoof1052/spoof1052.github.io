---
title: "Mon serveur maison"
summary: "Photos, musique et films à la maison, sans rien exposer sur Internet."
period: "Octobre à décembre 2026"
context: "Projet perso"
stack: ["Linux", "Docker", "VPN", "Chiffrement", "Sauvegardes"]
kind: perso
order: 7
diagram: serveur
---

## Le problème

Je voulais héberger les photos, la musique et les films de la famille à la maison, plutôt que chez un fournisseur de cloud. Avec une contrainte forte : que rien ne soit visible depuis Internet, et qu'une machine compromise ne puisse pas atteindre le reste de la maison.

## Ce que j'ai fait

J'ai pensé la sécurité en couches, pour qu'aucune barrière ne soit seule :

- **Le réseau.** Le serveur vit dans son propre réseau, derrière son propre routeur. Il ne peut pas joindre les appareils de la maison, et aucun port n'est ouvert sur Internet.
- **L'accès.** On ne s'y connecte que par un tunnel chiffré, depuis quelques appareils approuvés. Chaque personne a des droits selon son rôle : administration, usage perso ou famille.
- **La machine.** Disque chiffré, démarrage sécurisé, connexion par clé uniquement, mises à jour de sécurité automatiques.
- **Les services.** Chacun tourne dans son conteneur Docker, avec son propre utilisateur sans droits.

Autour, j'ai ajouté ce qui fait tenir un système dans la durée :

- une surveillance toutes les 15 minutes, avec alertes sur mon téléphone ;
- un rapport chaque semaine sur les mises à jour en attente ;
- des mises à jour de conteneurs qui ne partent que si la sauvegarde de la nuit a réussi ;
- une sauvegarde chiffrée chaque nuit, sur un disque déverrouillé seulement pendant la sauvegarde.

Chaque décision, chaque incident et chaque écart avec le plan de départ est consigné dans un journal.

## Ce que ça a changé

- Une dizaine de services utilisés au quotidien par la famille.
- Une restauration testée en vrai : la photothèque complète rechargée dans une base de test, avec des comptages identiques.
- Un test d'intrusion dont la première phase est validée : vu d'Internet, le serveur est invisible.

## Ce que j'en retiens

Un système fiable, c'est surtout ce qu'on prévoit pour le jour où quelque chose casse : alertes, sauvegardes testées et documentation. Les prochaines phases du test d'intrusion sont en cours.
