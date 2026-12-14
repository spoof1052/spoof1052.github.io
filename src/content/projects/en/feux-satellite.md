---
title: "Satellite-detected fires in France"
summary: "A free, automated data pipeline on 26 years of NASA fire detections: incremental ingestion, DuckDB and dbt, a blocking quality gate, Dagster, a daily run on GitHub Actions, comparison with fires reported to firefighters, weather and land cover, a large-fire risk model, alerts, open data, a chat over the data and a public dashboard."
period: "December 2026"
context: "Personal project"
stack: ["Python", "DuckDB", "dbt", "Dagster", "scikit-learn", "GitHub Actions", "GitHub Pages", "Cloudflare Workers AI", "GeoParquet", "Plotly", "pytest", "ruff", "mypy"]
repo: "https://github.com/spoof1052/feux-pipeline"
demo: "https://spoof1052.github.io/feux-pipeline/"
demoLabel: "Open the live dashboard (in French)"
kind: data
order: 2
diagram: feux
---

## The problem

I wanted to answer three questions with open data:

- which French regions burn the most;
- whether the fire season starts earlier;
- what share of reported fires the satellites detect.

NASA publishes the hot spots its satellites see every day (FIRMS), but two traps make the raw data misleading:

- a hot spot is not necessarily a fire: a steelworks is hot every day in the same place;
- the number of detections depends on how many satellites are in orbit.

So the challenge was twofold: build a chain that runs on its own every day, with no server and no cost, and that **never** publishes wrong data.

## What I did

- **Incremental ingestion** in Python from the FIRMS API. It only requests the missing days, plus the day before for late data. Temporary errors are retried, each window is loaded atomically, and duplicates are ignored thanks to a primary key.
- **Storage and transformation** with DuckDB and dbt, in three layers (raw, cleaned, business). Each detection is matched to its département with spatial SQL. Doubtful detections are **flagged rather than deleted**: low confidence, persistent heat source, or industrial site found by cross-checking the public IREP register (9,526 facilities).
- **A robust measure**: cell-days, meaning the roughly 1 km cells on fire each day, rather than the number of detections. Neighbouring cells in space and time are grouped into **fire episodes** with a recursive SQL query.
- **A blocking quality gate**: 153 data tests and 8 dbt unit tests. Tables are only exported after every check, and if a single one fails, the previous day's publication stays in place. A regression check also compares the key figures with the day before: a drop of more than 1% in any stock blocks publication, because dbt tests cannot see a table that is consistent but truncated.
- **Orchestration** with Dagster, where each dbt model becomes an asset and each test a check. The same job runs every morning on GitHub Actions, and the database is kept from one day to the next in a GitHub release.
- **A static dashboard** generated in Python (Jinja2, Plotly) and published on GitHub Pages. It includes a map of each detection at satellite-pixel precision and a "night" theme inspired by Nicolas Bouchaid's maps.
- **Backfilling the whole archive**, from November 2000 to today, in 5-day windows, with a request budget that respects the API quota and resumes where the previous run stopped. NASA's validated archive then replaces the near-real-time data for the same days, and MODIS and VIIRS remain two separate series.
- **Matching with reported fires**: 52,811 wildfires reported to firefighters from 2006 to 2025 (BDIFF database), which only give the municipality. A reported fire counts as seen if a satellite detection falls in its municipality, or within 2 km, between the day before the alert and 3 days after, or if a burnt area mapped by EFFIS (Copernicus) touches it on the same dates. Distances are computed in spatial SQL, in Lambert-93.
- **A site you can explore**: large fires (5 cell-days or more) shown by default, filters by year and season, and a "fires near me" search by municipality, from precomputed JSON files, with no server.
- **Weather for each département** since 2001 (Open-Meteo, ERA5 reanalysis): temperature, rain, wind, humidity, water balance. The backfill spends at most 4,500 calls per run and resumes where it stopped, and 30-day totals are computed over the calendar, not over rows, so they stay correct when a day is missing.
- **Fire type** from Corine Land Cover 2018: natural or agricultural vegetation. The giant polygons (up to 214,568 vertices) made the spatial join too slow; I rasterised them at 100 m, which brought the computation down from 6 min to 46 s for 746,604 cells.
- **A large-fire risk model** per département and per day: gradient boosting (scikit-learn) on 16 variables known on the day itself (weather, season, land cover, history), validated year by year on models trained only on the past, and retrained automatically when weather coverage changes.
- **Correcting the satellite effect** in the definition of a large fire: each period has its reference satellite (MODIS, Suomi NPP, NOAA-20) and its threshold, calibrated to give as many large fires as MODIS over the shared years.
- **Serverless alerts**: an "Active fires" page and an RSS feed of new large fires, generated with the site, excluding agricultural fires.
- **Open data**: five GeoParquet layers and the dbt documentation with its lineage, online, all produced behind the quality gate.
- **A chat over the data**: a Cloudflare Worker calls Workers AI (Gemma 4) with a summary of the data regenerated every day, and rate-limits by IP address. Free, with no key in the site.
- **Observability**: every step of every run is recorded, and a "Pipeline health" page shows them. A report appears on each run, and a GitHub issue opens on the first failure, then closes when things are back to normal.
- **The site republished on every merge** to `main`, from the latest validated publication, without calling the FIRMS API again.
- Every decision and every problem is written down in a project log.

## How I evaluated it

- **245 pytest tests** (mocked API, retries, quota, idempotence, quality gate, site generation, model) and **161 dbt checks**, plus ruff and mypy. CI runs them on every change, including the spatial tests and the full Dagster job.
- **Incremental loading checked on real data**: the first run makes 8 requests and loads 335 detections in 12.2 s. The second makes 3 requests, receives 39 rows and inserts none: there are no duplicates.
- **The industrial filter checked by hand**: over the first ten days, the 143 detections set aside out of 222 fall around four facilities in the Fos-sur-Mer and Étang de Berre area. I checked each facility by name (lime, chemicals, oil refining).
- **In production**: the backfill loaded 3,343 windows without a failure, i.e. 794,772 rows, in 1 h 22, including 40 min of pauses due to the quota. The full pipeline then runs in under 2 minutes over the 26 years, and the compressed database weighs 135 MB. The cost is €0.
- **Stress-testing the match with reported fires**: at 0 or 5 km instead of 2, the share of fires of 10 ha or more that are seen goes from 55.5% to 50.4% or 58.0%. With dates shifted by one year, 2.9% of fires of 10 ha or more would be "seen" by chance. I also tried a radius that grows with the fire's area: it only recovers 4 large fires out of 282, so I did not keep it.
- **Every loosening of the match simulated before being coded**, on the 282 fires of 100 ha or more, measuring chance: a ±7-day window or a 10 km radius gained 8 fires but tripled or quadrupled chance matches. Counting detections set aside as industrial gains the same 8 fires with less chance (from 2.3% to 4.3%); EFFIS adds 4 more with no extra chance. Production gave exactly the simulated figures.
- **The industrial filter tested against a real wildfire**: during the Gironde fires of July 2022, it sets aside about 490 detections out of 5,670 (9%). A stricter rule only recovered about a hundred, so I kept it and documented the limitation.
- **The quality gate tested by a real incident**: the first run on GitHub Actions failed (dbt received a relative path on a fresh machine). Nothing was published.
- **The risk model compared with a simple baseline** (the département's start rate for that month), not with zero: over 2016-2026, its average precision is 6.4 times the baseline's (0.024 vs 0.0038), its AUC 0.892 vs 0.740, and the riskiest 5% of département-days contain 59% of large-fire starts (40% for the baseline).
- **The satellite effect measured before being corrected**: with a single threshold, there were 20.1 large fires a year in 2001-2011 and 89.6 in 2012-2025, only because VIIRS sees more cells. With a threshold per satellite: 20.1 and 20.4.
- **An audit scored out of 100** (security, code, site correctness), raised from 66 to 97 after fixes: API key masked in every published error, least-privilege workflow permissions, actions pinned by hash, content security policy checked in a real browser, mypy in CI.

## What it changed

- **The regional ranking flipped.** Over 26 years, 60% of detections in France (248,204) fall on industrial sites. Without the filters, Provence-Alpes-Côte d'Azur (43,286 cell-days) and Hauts-de-France (35,789) came first. With them, Nouvelle-Aquitaine (23,815) and Occitanie (19,419) move ahead, and Hauts-de-France drops to 2,924.
- **An audit found a steelworks at the top of the "fires".** The first episode on the map was the Dunkirk blast-furnace area, seen hot on only 2 days, below the 3-day threshold of the industrial rule. I lowered the threshold to 2 days after checking in the database that nothing else was set aside: 11 more detections removed, and Hauts-de-France goes from 8 to 1 cell-day.
- **147,454 probable fires** remain, i.e. 89,196 cell-days in 52,153 episodes, across all 96 départements. The largest are Gironde in July 2026 (1,064 cell-days over 11 days) and in July 2022 (542), and Pyrénées-Atlantiques in February 2026 (744).
- **The season starts earlier in the farming north, not in the south.** The slope of the season start is −17.5 days per decade with MODIS and −20.2 with VIIRS in Centre-Val de Loire, and −17.2 and −15.6 in Hauts-de-France. It is close to zero in Provence-Alpes-Côte d'Azur (−0.7 and −5.0) and Nouvelle-Aquitaine (+1.1 and +1.8). Both satellites give the same sign in 11 regions out of 13. This is a description, not a statistical test.
- **Satellites see large fires, not small ones.** Of 50,946 fires reported in mainland France, only 10.7% are seen, but they account for 74.3% of the burnt area. 86.5% of fires of 100 ha or more are seen (82.3% with the first rule), against 6.0% of fires under 1 ha. The arrival of VIIRS in 2012 raises the share of fires of 10 ha or more that are seen from 40% to 64%.
- **Drought heralds large fires.** In season, a large fire starts 1.3 times per 1,000 days on a rainy day, against 18.7 after more than 30 days without rain. This is a correlation, hence a model judged against a seasonal baseline.
- **Most fires seen are agricultural.** 59% of detected episodes fall on farmland, and only 4.5% of them match a reported fire, against 17.8% in natural vegetation. Alerts leave them out: 189 a year over 2016-2025.
- The pipeline runs on its own every morning, and the public site says when it was last updated.

## What I took away

- **Test from a fresh machine.** My environment kept a generated file that hid a relative-path bug. Only the first run on a clean runner revealed it.
- **A source can stop without an error.** The Suomi NPP satellite stopped being processed by FIRMS, but the API simply returned zero rows. Hence the "silent sensor" check, which compares each sensor with the others.
- **Don't take an API's documentation at its word.** It promised 10-day windows, the API only accepts 5, and the quota shows up as a 400 error, not a 429. Stopping after 10 consecutive failures and a dry run before the real one kept me from burning the quota for nothing.
- **Raw data lies by default.** Over 26 years, 60% of the hot spots in France were factories. Cross-checking with a public register helped more than any threshold tuning.
- **Measure chance before concluding.** Matching by municipality and date always finds something. Shifting the dates by one year gives the coincidence rate, and that is what makes the result credible. Redoing this calculation for a new source, I found my own mistake: I was underestimating chance (4.3%, not 3.4%, for the chosen rule). I corrected it everywhere and noted it in the log.
- **A second source does not always add much.** EFFIS only finds 4 more large fires, because it starts from the same MODIS images as FIRMS. I measured it before integrating it, and a small but measured gain is still a result.
- **Measure what does not depend on the instrument.** Counting cell-days rather than detections keeps comparisons possible when the satellite fleet changes.
- **A model must beat a baseline, not zero.** Dry days are also summer days: without a comparison with a monthly average per département, a good score would have proved nothing.
- **Fix the instrument before the target.** The first model was partly learning the arrival of new satellites. Recalibrating the definition of a large fire made the target rarer and the gain over the baseline clearer (×6.4 instead of ×3.9).
- **A network outage must not look like a first run.** A download incident showed me that a network error could have restarted the pipeline from an empty database, then overwritten the history. Only an explicit "404" now means "first run".
- **A free offer can disappear.** The free API planned for the chat no longer existed at the first try. Testing the provider before coding the integration saved me from building it for nothing.
- **Say what you don't know.** Before the history, the page said "no answer possible yet" rather than showing a trend computed over ten days. Now it shows two separate series and says so.
