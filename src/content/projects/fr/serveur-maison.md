---
title: "Mon serveur maison"
summary: "Photos, musique et films à la maison, sans rien exposer sur Internet."
period: "Octobre à décembre 2026"
context: "Projet perso"
stack: ["Linux", "Docker", "VPN", "Chiffrement", "Sauvegardes"]
kind: perso
order: 8
diagram: serveur
---

## Le problème

Je voulais garder les photos, la musique et les films de la famille à la maison, plutôt que chez un fournisseur de cloud. À deux conditions : que rien ne soit visible depuis Internet, et que si le serveur est piraté, le reste de la maison reste hors d'atteinte.

## Ce que j'ai fait

Il y a plusieurs barrières, pour que tout ne repose pas sur une seule :

- **Le réseau.** Le serveur vit dans son propre réseau, derrière son propre routeur. Il ne peut pas joindre les appareils de la maison, et aucun port n'est ouvert sur Internet.
- **L'accès.** On ne s'y connecte que par un tunnel chiffré, depuis quelques appareils approuvés. Chaque personne a des droits selon son rôle : administration, usage perso ou famille.
- **La machine.** Disque chiffré, démarrage sécurisé, connexion par clé uniquement, mises à jour de sécurité automatiques.
- **Les services.** Chacun tourne dans son conteneur Docker, avec son propre utilisateur sans droits.

Pour que ça tienne dans le temps, j'ai ajouté :

- une surveillance toutes les 15 minutes, avec alertes sur mon téléphone ;
- un rapport chaque semaine sur les mises à jour en attente ;
- des mises à jour de conteneurs qui ne partent que si la sauvegarde de la nuit a réussi ;
- une sauvegarde chiffrée chaque nuit, sur un disque déverrouillé seulement pendant la sauvegarde.

Je note dans un journal les décisions, les incidents et tout ce qui s'écarte du plan de départ.

## Ce que ça a changé

- La famille utilise une dizaine de services au quotidien.
- J'ai testé une vraie restauration : la photothèque complète, rechargée dans une base de test, avec le même nombre d'éléments.
- La première phase du test d'intrusion est validée : vu d'Internet, le serveur est invisible. Les suivantes sont en cours.

## Ce que j'en retiens

Installer les services n'est qu'une partie du travail. Le reste, c'est se préparer au jour où quelque chose casse : des alertes, des sauvegardes qu'on a vraiment testées et des notes à jour.
