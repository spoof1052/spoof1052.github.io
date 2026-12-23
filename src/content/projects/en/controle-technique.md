---
title: "What a vehicle inspection costs across France"
summary: "A map of prices by département, in Python and then in R."
period: "November 2023"
context: "ESIEE Paris"
stack: ["Python", "Dash", "R", "Pandas"]
kind: data
order: 7
repo: https://github.com/titxuancdx/dashboard_python_technical_check
---

## The problem

Vehicle inspection prices vary a lot between garages. I wanted to know where in France it costs the most.

## What I did

The code is split into three parts, so one step can change without touching the others:

1. **Downloading** prices published on the French government website, with Selenium;
2. **Processing** the data: average price per département and per vehicle type;
3. **An interactive dashboard**: a map of average prices, with filters by region, département and vehicle type.

I made the same dashboard twice, in Python with Dash and then [in R](https://github.com/titxuancdx/dashboard_R_technical_check), to compare the two.

## What it showed

In November 2023, the most populated areas, such as Paris, Rennes or the Riviera, were above average. More surprisingly, départements in Auvergne-Rhône-Alpes were expensive too. Prices are fetched at every run, so the map updates itself.
