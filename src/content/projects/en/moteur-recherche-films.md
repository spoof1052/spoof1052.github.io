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

Build a real end-to-end data pipeline: fetch data from a public website, store it, make it searchable and show it in an interface.

## What we did

As a pair, and I took part from start to finish:

- **Scraping** film pages from SensCritique with Scrapy.
- **Storage** in MongoDB, chosen for how easily it handles records of varying shape.
- **Full-text search** with Elasticsearch, which we chose to explore in depth rather than polish the map.
- **A web interface** in Flask, with HTML, CSS and JavaScript.
- **Two Docker images** orchestrated with Docker Compose: one for scraping, one for the app.

## What changed

The whole pipeline starts with `docker-compose up -d`, and an animated demo is in the README.

## What I took from it

We had used Dash on an earlier project and wanted to try something else: Flask was easy to pick up. Next time I would try Django for its built-in security features.
