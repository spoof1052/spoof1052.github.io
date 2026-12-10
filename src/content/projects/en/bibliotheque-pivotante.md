---
title: "A pivoting bookcase under a sloped ceiling"
summary: "One Python script for every measurement, checked before cutting."
period: "Design finished November 2026"
context: "Personal project, woodworking"
stack: ["Python", "Parametric design"]
kind: perso
order: 8
---

## The problem

Make a bookcase full of books pivot in a narrow space under a sloped ceiling, without hitting the walls.

## What I did

I put every measurement in a single Python script that generates the plan, the cut list and the build guide. I computed the opening path to choose shelf depths, estimated loads to size the pivot, and checked every screwed joint against fixed rules.

## What changed

All 22 joints pass the rules, and the calculation caught a mistake: at 35 cm deep, the bookcase would have hit the wall as it turned, so it is capped at 26.5 cm. Building it is the next step.
