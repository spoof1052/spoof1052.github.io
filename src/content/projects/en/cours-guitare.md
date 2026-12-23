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

When you start the guitar, it is easy to get lost on the neck. The pentatonic scale helps you find your way, but it is often taught as five shapes to learn by heart, without saying where they come from.

## What I did

The course starts from what everyone knows, do re mi fa sol la ti, and shows that removing fa and ti leaves the five notes of the pentatonic scale. It then presents the 5 positions ("boxes") that cover the neck.

- **An interactive neck**, drawn in SVG: pick a box, show the note names or the fingers to use, and listen to it.
- **13 tab exercises**, generated from the box data and played back with sound: technique (hammer-ons, pull-offs, slides), rhythm and neck memory.
- **Two scored quizzes**: name a note on the neck, and recognise a note by ear.
- **A looping backing track** (A minor, G) with adjustable tempo, to improvise over.
- **A 4-week practice plan.**

## Under the hood

- Everything fits in a single page of HTML, CSS and JavaScript, with no framework and no dependencies.
- There are no audio files: the guitar and the backing track are synthesised live with the Web Audio API.
- The 5 boxes are described once. The neck, the exercises and the quizzes are all built from there.
- The course also works on a phone and in dark mode.
