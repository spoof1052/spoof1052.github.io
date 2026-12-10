---
title: "My home server"
summary: "Photos, music and films at home, with nothing exposed to the internet."
period: "October to December 2026"
context: "Personal project"
stack: ["Linux", "Docker", "VPN", "Encryption", "Backups"]
kind: perso
order: 7
diagram: serveur
---

## The problem

I wanted to host the family's photos, music and films at home rather than with a cloud provider. With one hard constraint: nothing visible from the internet, and a compromised machine must not be able to reach the rest of the house.

## What I did

I designed security in layers, so that no barrier stands alone:

- **Network.** The server lives on its own network, behind its own router. It cannot reach devices in the house, and no port is open to the internet.
- **Access.** You can only connect through an encrypted tunnel, from a few approved devices. Each person gets rights by role: admin, personal use or family.
- **Machine.** Encrypted disk, secure boot, key-only login, automatic security updates.
- **Services.** Each one runs in its own Docker container, under its own unprivileged user.

Around that, I added what keeps a system healthy over time:

- monitoring every 15 minutes, with alerts on my phone;
- a weekly report on pending updates;
- container updates that only run if the previous night's backup succeeded;
- an encrypted backup every night, to a disk that is only mounted during the backup.

Every decision, incident and deviation from the original plan is written down in a log.

## What changed

- About ten services the family uses every day.
- A restore tested for real: the full photo library reloaded into a test database, with identical counts.
- A penetration test whose first phase passed: seen from the internet, the server is invisible.

## What I took from it

A reliable system is mostly about what you plan for the day something breaks: alerts, tested backups and documentation. The next phases of the penetration test are under way.
