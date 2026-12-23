---
title: "Woodworking: two made-to-measure pieces"
summary: "A log store I built, and a pivoting bookcase that's still on paper."
period: "November 2026"
context: "Personal projects, woodworking"
stack: ["Python", "Parametric design", "Solid fir", "Screw rules"]
kind: perso
order: 9
diagram: bibliotheque
---

Two pieces of furniture designed for tight spaces. The log store is in place next to the fireplace, the bookcase is still waiting to be built.

## A pivoting bookcase under a sloped ceiling

### The problem

I want a bookcase that pivots like a door, in a narrow space, under a sloped ceiling. Loaded, it would weigh close to 100 kg, and it has to turn without hitting the walls.

### What I did

I prepared it a bit like a data project:

- **Survey.** I measured the space in detail, including the ceiling profile at five points.
- **Script.** Every measurement is in one Python script, which generates the plan, the cut list and the build guide. If I change a measurement, everything follows.
- **Geometry.** I computed the opening path to choose the shelf depth.
- **Loads.** I estimated books at 20 kg per metre, checked at 25, to size the pivot.
- **Checks.** The script checks every screwed joint: anchoring, margins, diameter, pilot hole.

### What changed

- The calculation saved me from a mistake: at 35 cm deep, the shelf would have hit the wall as it turned. I capped it at 26.5 cm.
- All 22 joints pass the checks.
- Estimated weight: about 44 kg empty and 96 kg loaded, with 6 mm and 4 mm of clearance when opening.

All of this is still calculation: the next step is to build it.

## A log store next to the fireplace

### The problem

The firewood needed a place near the fireplace. The piece had to slot in between a bench and the mantelpiece, and follow their lines.

### What I did

- **Survey.** I took all the measurements of the spot.
- **Design.** A piece in 18 mm solid fir, varnished, that follows the lines of the mantelpiece, with five compartments by size of wood.
- **Cutting.** I listed the parts and planned the cuts from 4 standard shelf boards, to limit offcuts.
- **Screws.** I checked every joint against woodworking rules: anchoring depth, screw diameter against edge thickness, distance between the tip and the opposite face. That made me rethink the cleats, the base and the wall fixing.

| Compartment | For |
|---|---|
| Large | Big logs |
| Medium | Medium logs |
| Small | Kindling |
| Narrow | Twigs |
| Niche | Firelighters and tools |

### The result

<figure class="photo-pair">
<div><img src="/photos/range-buches-avant.jpg" alt="The empty spot next to the fireplace, before the piece." width="750" height="1000" loading="lazy" /><span>Before</span></div>
<div><img src="/photos/range-buches-apres.jpg" alt="The finished log store in varnished fir, its compartments filled with wood." width="750" height="1000" loading="lazy" /><span>After</span></div>
<figcaption>The piece follows the mantelpiece and sorts the wood by size.</figcaption>
</figure>

- The piece is built, in use, and true to the plan: 91 × 161.4 × 54.5 cm overall, 19 part references.
- Full, it weighs around 280 kg, which drove the choice of base and wall fixing.
- Every compartment gets used, from big logs to twigs.

I wrote the plan with help from Claude, and every measurement comes from my own survey.
