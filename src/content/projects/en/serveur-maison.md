---
title: "My home server"
summary: "Photos, music and films at home, with nothing exposed to the internet."
period: "October to December 2026"
context: "Personal project"
stack: ["Linux", "Docker", "VPN", "Encryption", "Backups"]
kind: perso
order: 8
diagram: serveur
---

## The problem

I wanted to keep the family's photos, music and films at home rather than with a cloud provider. On two conditions: nothing is visible from the internet, and if the server gets hacked, the rest of the house stays out of reach.

## What I did

There are several barriers, so that not everything rests on one:

- **Network.** The server lives on its own network, behind its own router. It cannot reach devices in the house, and no port is open to the internet.
- **Access.** You can only connect through an encrypted tunnel, from a few approved devices. Each person gets rights by role: admin, personal use or family.
- **Machine.** Encrypted disk, secure boot, key-only login, automatic security updates.
- **Services.** Each one runs in its own Docker container, under its own unprivileged user.

To keep it running over time, I added:

- monitoring every 15 minutes, with alerts on my phone;
- a weekly report on pending updates;
- container updates that only run if the previous night's backup succeeded;
- an encrypted backup every night, to a disk that is only mounted during the backup.

I keep a log of decisions, incidents and anything that departs from the original plan.

## What changed

- The family uses about ten services every day.
- I tested a real restore: the full photo library, reloaded into a test database, with the same number of items.
- The first phase of the penetration test passed: seen from the internet, the server is invisible. The next phases are under way.

## What I took from it

Installing the services is only part of the work. The rest is getting ready for the day something breaks: alerts, backups you have actually tested, and up-to-date notes.
