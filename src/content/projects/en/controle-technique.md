---
title: "What a vehicle inspection costs across France"
summary: "A map of prices by département, in Python and then in R."
period: "November 2023"
context: "ESIEE Paris"
stack: ["Python", "Dash", "R", "Pandas"]
kind: data
order: 6
repo: https://github.com/titxuancdx/dashboard_python_technical_check
---

## The problem

Vehicle inspection prices vary a lot between garages. Where in France is it most expensive, and what does the map say?

## What I did

I split the code into three independent modules, so one step can change without touching the others:

1. **Downloading** prices published on the French government website, with Selenium;
2. **Processing** the data: average price per département and per vehicle type;
3. **An interactive dashboard**: choropleth map of average prices, filters by region, département and vehicle type.

I built the same dashboard twice, in Python with Dash and then [in R](https://github.com/titxuancdx/dashboard_R_technical_check), to compare the two ecosystems.

## What it showed

At the time of the analysis (November 2023), the most populated areas, such as Paris, Rennes or the Riviera, sit above average, and départements in Auvergne-Rhône-Alpes are surprisingly expensive. Since the data is fetched live, the map updates each time it runs.
