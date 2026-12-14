---
title: "A social network, from API to front end"
summary: "A complete data-driven application, built as a team."
period: "2024 to 2025"
context: "ESIEE Paris, final year, Fullstack Data course, team project"
stack: ["Python", "FastAPI", "PostgreSQL", "React", "TypeScript", "Docker"]
kind: data
order: 4
repo: https://github.com/titxuancdx/E5-FullStack_application
diagram: reseau
---

## The problem

The Fullstack Data course asked for a complete application built around data. We chose a social network: it forces you to handle accounts, content, relationships between users and real security concerns.

## What we did

As a team, we built what follows. I took part from start to finish.

- **A FastAPI REST API** for the network's four objects (users, posts, comments, likes), with HTTP Bearer authentication and JWT tokens.
- **A PostgreSQL database**, with hashed and salted passwords.
- **A React and TypeScript front end** (Vite, PrimeReact, Bootstrap, Axios): sign-in, paginated feed, user search, follows, posts with images, likes, comments, editable profile page.
- **One-command start-up** with Docker Compose.

## What changed

The app runs end to end locally, and the README documents installation, architecture and our choices.

## What I took from it

We wrote down our own limits: images stored as base64 in the database, which isn't ideal, no HTTPS locally, and a session token exposed to a possible XSS flaw. Being able to say what you would improve is part of the job.
