---
title: "Woodworking: two made-to-measure pieces"
summary: "A finished log store and a pivoting bookcase in the works, both based on real measurements and checked before cutting."
period: "November 2026"
context: "Personal projects, woodworking"
stack: ["Python", "Parametric design", "Solid fir", "Screw rules"]
kind: perso
order: 8
diagram: bibliotheque
---

Two pieces of furniture designed for tight spaces, with the same method: measure what is there, calculate everything, and check every joint against fixed rules before the first cut.

## A pivoting bookcase under a sloped ceiling

### The problem

A bookcase that pivots like a door, in a narrow space, under a sloped ceiling. Loaded, it weighs close to 100 kg, and every centimetre matters for it to turn without hitting the walls.

### What I did

I treated the furniture like a small data project:

- **Survey.** I measured the space in detail, including the ceiling profile at five points.
- **A single source of truth.** Every measurement lives in one Python script. The plan, the cut list and the build guide are generated from it, so a changed measurement updates everywhere.
- **Geometry.** I computed the opening path to choose the shelf depth.
- **Loads.** I estimated books at 20 kg per metre, checked at 25, to size the pivot.
- **Checks.** Every screwed joint is checked against fixed rules: anchoring, margins, diameter, pilot hole.

### What changed

- The calculation caught a mistake: at 35 cm deep, the shelf would have hit the wall as it turned. It is capped at 26.5 cm.
- All 22 joints pass the rules.
- Estimated weight: about 44 kg empty and 96 kg loaded, with 6 mm and 4 mm of clearance when opening.

These figures are calculated, not yet measured: building it is the next step.

## A log store next to the fireplace

### The problem

The firewood needed a place near the fireplace. The piece had to fit a tight space, between a bench and the mantelpiece, and follow their lines.

### What I did

- **Survey.** I measured the spot in detail before drawing anything.
- **Design.** A piece in 18 mm solid fir, varnished, that follows the lines of the mantelpiece. Five compartments by size of wood.
- **Cutting.** I wrote the bill of materials and a cutting plan from 4 standard shelf boards, to limit offcuts.
- **Screws.** I checked every joint against woodworking rules: anchoring depth, screw diameter against edge thickness, distance between the tip and the opposite face. This led me to change several choices: the cleats, the base and the wall fixing.

| Compartment | For |
|---|---|
| Large | Big logs |
| Medium | Medium logs |
| Small | Kindling |
| Narrow | Twigs |
| Niche | Firelighters and tools |

### The result

<figure class="photo-pair">
<div><img src="/photos/range-buches-avant.jpg" alt="The empty spot next to the fireplace, before the piece." width="660" height="1200" loading="lazy" /><span>Before</span></div>
<div><img src="/photos/range-buches-apres.jpg" alt="The finished log store in varnished fir, its compartments filled with wood." width="660" height="1200" loading="lazy" /><span>After</span></div>
<figcaption>The piece follows the mantelpiece and sorts the wood by size.</figcaption>
</figure>

- The piece is built and in use, true to the plan: 91 × 161.4 × 54.5 cm overall, 19 part references.
- Full, it weighs around 280 kg, which drove the choice of base and wall fixing.
- Every compartment found its use, from big logs to twigs.

I wrote the plan with help from Claude, and every measurement comes from my own survey.
