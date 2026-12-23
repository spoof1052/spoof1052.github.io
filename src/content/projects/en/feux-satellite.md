---
title: "Satellite-detected fires in France"
summary: "A public dashboard of fires in France, updated every day. It draws on 26 years of NASA satellite detections and forecasts the risk for each department."
period: "December 2026"
context: "Personal project"
stack: ["Python", "DuckDB", "dbt", "Dagster", "scikit-learn", "GitHub Actions", "GitHub Pages", "Cloudflare Workers AI", "GeoParquet", "Plotly", "pytest", "ruff", "mypy"]
repo: "https://github.com/spoof1052/feux-pipeline"
demo: "https://spoof1052.github.io/feux-pipeline/"
demoLabel: "Open the live dashboard (in French)"
kind: data
order: 1
diagram: feux
---

## The problem

I wanted to answer three questions with open data: which French regions burn the most, whether the fire season starts earlier, and what share of reported fires satellites actually see.

NASA publishes the hot spots its satellites see every day (FIRMS), but two traps make the raw data misleading: a hot spot is not necessarily a fire (a steelworks is hot every day in the same place), and the number of detections depends on how many satellites are in orbit. So I needed a chain that runs on its own every day, with no server and no cost, and that **never** publishes wrong data.

## What I built

Every morning a GitHub Actions job, orchestrated by Dagster, fetches new detections, transforms them with DuckDB and dbt, checks them, then publishes a static dashboard, an alert feed and five open data layers in GeoParquet. The history runs from November 2000 to today, joined with fires reported to firefighters (BDIFF), weather (Open-Meteo), land cover (Corine Land Cover) and the register of industrial sites (IREP).

## Three decisions that matter

- **A blocking quality gate.** More than 160 dbt checks run before anything is published, plus a regression check: if a table shrinks by more than 1% compared with the day before, nothing is published and the previous version stays online. It paid off on the very first GitHub Actions run, which failed on a relative path and published nothing.
- **Flag rather than delete.** Doubtful detections (industrial sites, persistent heat, low confidence) are kept and labelled. Result: 60% of detections in France over 26 years are factories, and the regional ranking flips once that filter is applied.
- **Measure what does not depend on the instrument.** I count cell-days (about 1 km² on fire on a given day) rather than detections, and the "large fire" threshold is calibrated per satellite. With a single threshold, large fires went from 20 a year before 2012 to 90 after, only because VIIRS sees better; with calibration, 20.1 and 20.4.

## What the data shows

- **Satellites see large fires, not small ones**: 86.5% of reported fires of 100 ha or more are detected, against 6% of fires under 1 ha. I measured the chance-match rate (dates shifted by a year) before drawing conclusions.
- **The season starts earlier in the farming north, not in the south**: about −17 days per decade in Centre-Val de Loire and Hauts-de-France, almost nothing in Provence-Alpes-Côte d'Azur. This is a description, not a statistical test.
- **A large-fire risk model** per département and per day (gradient boosting, validated year by year on past data only) beats a simple seasonal baseline: AUC 0.968 against 0.864 over 74 natural fire starts, and the riskiest 5% of days hold 82% of them, against 57% for the baseline.

## How I evaluated it

More than 250 pytest tests and 160 dbt checks run in CI on every change, with ruff and mypy. I checked the cases that matter by hand: the industrial sites filtered out, named one by one; the match with reported fires, tested at 0, 2 and 5 km; the industrial filter against the 2022 Gironde fires, where it drops 9% of real detections, a limit I kept and documented. The 26-year backfill loaded 794,772 rows without a failure, and the full pipeline runs in under 2 minutes for €0.

## How I built it

Claude Code wrote most of the code under my direction, over a few days. I chose the questions and the sources, set the quality rules, simulated every loosening of the matching before it was coded, checked results against the real data and made every trade-off. Each decision and each mistake is logged in the [project journal](https://github.com/spoof1052/feux-pipeline/blob/main/JOURNAL.md) (in French), and the full method is in the [README](https://github.com/spoof1052/feux-pipeline#readme).

## What I took away

- **Raw data lies by default.** Cross-checking against a public register did more than any threshold tuning.
- **A model has to beat a baseline, not zero.** Dry days are also summer days: without comparing to a per-month, per-département average, a good score would have proved nothing.
- **A source can stop without an error.** One satellite stopped being processed and the API simply returned zero rows. Hence a "silent sensor" check that compares each sensor with the others.
