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

The Fullstack Data course asked for a complete application built around data. We chose a social network because you have to handle accounts, content and relationships between users, and take security seriously.

## What we did

This was teamwork, and I took part from start to finish.

- **A FastAPI REST API** for the network's four objects (users, posts, comments, likes), with HTTP Bearer authentication and JWT tokens.
- **A PostgreSQL database**, with hashed and salted passwords.
- **A React and TypeScript front end** (Vite, PrimeReact, Bootstrap, Axios): sign-in, paginated feed, user search, follows, posts with images, likes, comments, editable profile page.
- **One-command start-up** with Docker Compose.

## What changed

The app runs end to end locally, and the README explains how to install it, how it is built and why.

## What I took from it

It isn't perfect, and we said so in the project: images are stored as base64 in the database, there is no HTTPS locally, and the session token would be exposed by an XSS flaw. That is where I would start if I picked it up again.
