---
title: "A pivoting bookcase under a sloped ceiling"
summary: "One Python script for every measurement, checked before cutting."
period: "Design finished November 2026"
context: "Personal project, woodworking"
stack: ["Python", "Parametric design"]
kind: perso
order: 8
diagram: bibliotheque
---

## The problem

A bookcase that pivots like a door, in a narrow space, under a sloped ceiling. Loaded, it weighs close to 100 kg, and every centimetre matters for it to turn without hitting the walls.

## What I did

I treated the furniture like a small data project:

- **Survey.** I measured the space in detail, including the ceiling profile at five points.
- **A single source of truth.** Every measurement lives in one Python script. The plan, the cut list and the build guide are generated from it, so a changed measurement updates everywhere.
- **Geometry.** I computed the opening path to choose the shelf depth.
- **Loads.** I estimated books at 20 kg per metre, checked at 25, to size the pivot.
- **Checks.** Every screwed joint is checked against fixed rules: anchoring, margins, diameter, pilot hole.

## What changed

- The calculation caught a mistake: at 35 cm deep, the shelf would have hit the wall as it turned. It is capped at 26.5 cm.
- All 22 joints pass the rules.
- Estimated weight: about 44 kg empty and 96 kg loaded, with 6 mm and 4 mm of clearance when opening.

These figures are calculated, not yet measured: building it is the next step.
