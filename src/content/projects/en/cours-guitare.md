---
title: "Interactive guitar course: the 5 pentatonic boxes"
summary: "A web app that teaches beginner guitarists to find their way around the whole neck, with sound generated in the browser."
period: "December 2026"
context: "Personal project, educational web app"
stack: ["HTML", "CSS", "JavaScript", "SVG", "Web Audio API"]
repo: "https://github.com/spoof1052/cours-guitare"
demo: "https://spoof1052.github.io/cours-guitare/"
demoLabel: "Try the course"
kind: perso
order: 10
diagram: guitare
---

## The problem

For a beginner, the guitar neck looks like a grid with no landmarks. The pentatonic scale helps you find your way, but it is often taught as five shapes to learn by heart, without explaining where they come from.

## What I did

The course starts from what everyone knows, do re mi fa sol la ti, and shows that removing fa and ti leaves the five notes of the pentatonic scale. It then presents the 5 positions ("boxes") that cover the neck.

- **An interactive neck**, drawn in SVG: pick a box, show the note names or the fingers to use, and listen to it.
- **13 tab exercises**, generated from the box data and played back with sound: technique (hammer-ons, pull-offs, slides), rhythm and neck memory.
- **Two scored quizzes**: name a note on the neck, and recognise a note by ear.
- **A looping backing track** (A minor, G) with adjustable tempo, to improvise over.
- **A 4-week practice plan.**

## Under the hood

- HTML, CSS and JavaScript, with no framework and no dependencies: it all fits in a single page.
- Guitar and backing sounds are synthesised in real time with the Web Audio API, with no audio files.
- The positions of the 5 boxes are described once, and the neck, the exercises and the quizzes are all built from that data.
- The interface adapts to mobile and supports dark mode.
