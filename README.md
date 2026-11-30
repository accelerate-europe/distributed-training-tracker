# Distributed Training Tracker

A public record of AI training runs carried out across distant data centres or by several owners, the companies building their software and networks, the regulation that bears on them and the trends they show. Curated by Accelerate Europe.

The tracker: https://distributed-training.accelerate-europe.org/

## What is here

- `data/record.json`: the public record (runs, figures, news, sites, regulation, concepts and companies), dated by its `asof` field. Every figure comes from a source that was opened and read; quotations show where each figure was read.
- `src/`: the parts of the page. `build.py` splices them and the record into one HTML file.
- `.github/workflows/pages.yml`: builds the page on every push and publishes it from `main`.

## Building the page

From `src/`, with Python 3:

```
python3 build.py --public ../data/record.json index.html --site
```

The page loads D3 from jsDelivr and needs no other build step.

## How the record is updated

The record is curated in a private working copy, where new runs are reviewed before they enter it. Updates arrive here as a new `data/record.json` and, when the page changes, new files in `src/`. A push to `main` rebuilds and republishes the site.

## Citing

Every page of the tracker has a Cite button with the reference as text or BibTeX, and each run has its own address (`#map/<run id>`).

## Licence

- The record in `data/` is shared under the Creative Commons Attribution 4.0 International licence (`LICENSE-DATA`): it may be reused and adapted with credit.
- The code in `src/` and `.github/` is released under the MIT licence (`LICENSE`).
- Quotations from sources remain with their rights holders and are reproduced as quotations; neither licence covers them.

## Publishing set-up (once)

1. Settings, Pages, Source: GitHub Actions.
2. Custom domain: `distributed-training.accelerate-europe.org`, then Enforce HTTPS once the certificate is issued.
3. The DNS record for the domain is a CNAME to `accelerate-europe.github.io`.
