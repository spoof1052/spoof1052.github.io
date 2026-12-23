---
title: "A film search engine"
summary: "From web scraping to full-text search, in one command."
period: "January 2024"
context: "ESIEE Paris, team project"
stack: ["Scrapy", "MongoDB", "Elasticsearch", "Flask", "Docker"]
kind: data
order: 5
repo: https://github.com/titxuancdx/E4-data_engineering_tools
diagram: films
---

## The problem

The goal was to build the whole chain: fetch data from a public website, store it, make it searchable and show it in an interface.

## What we did

There were two of us, and I took part from start to finish:

- **Scraping** film pages from SensCritique with Scrapy.
- **Storage** in MongoDB, because the records don't all have the same shape.
- **Full-text search** with Elasticsearch, which we preferred to explore in depth rather than polish the map.
- **A web interface** in Flask, with HTML, CSS and JavaScript.
- **Two Docker images** orchestrated with Docker Compose: one for scraping, one for the app.

## What changed

Everything starts with `docker-compose up -d`, and the README has an animated demo.

## What I took from it

We already knew Dash and wanted to try something else. Flask was easy to pick up. Next time I would try Django, for its built-in security features.
