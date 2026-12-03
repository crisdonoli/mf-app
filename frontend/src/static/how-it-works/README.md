# How It Works — Scrollytelling Visual Assets

Place or replace visual assets in this folder (`mf-app/frontend/src/static/how-it-works/`) to update the sticky scrollytelling stage on the `/how-it-works` page.

## Automatic Asset Discovery

The **How It Works** page automatically discovers any `.png`, `.webp`, `.jpg`, `.jpeg`, or `.svg` image in this directory whose filename stem matches one of the step asset keys below.

- **If a matching image is present:** It is rendered in the sticky scrollytelling visual pane (with click-to-expand fullscreen lightbox support).
- **If no matching image is present:** A clean, structured visual placeholder is rendered automatically until you drop a matching file into this folder.

## Scrollytelling Step Slots

| Step | Stage | Asset Filename Stem | Status |
| :--- | :--- | :--- | :--- |
| **01** | Stage 1 · ELT | `01-automated-download` | Placeholder (ready to add `.png` / `.webp` / `.svg`) |
| **02** | Stage 1 · ELT | `02-structured-parsing` | Placeholder (ready to add `.png` / `.webp` / `.svg`) |
| **03** | Stage 1 · ELT | `03-speeches-participants` | Placeholder (ready to add `.png` / `.webp` / `.svg`) |
| **04** | Stage 1 · ELT | `04-agenda-linking` | Placeholder (ready to add `.png` / `.webp` / `.svg`) |
| **05** | Stage 2 · Database | `05-database-schemas` | Interactive Schema Catalog + Placeholder slot |
| **06** | Stage 2 · Database | `06-parquet-duckdb` | Architecture Diagram + Placeholder slot |
| **07** | Stage 3 · Topic Classification | `07-relevance-distribution` | Populated (`07-relevance-distribution.png`) |
| **08** | Stage 3 · Topic Classification | `08-macro-distribution` | Populated (`08-macro-distribution.png`) |
| **09** | Stage 3 · Topic Classification | `09-taxonomy-subclasses` (+ `09b-subclass-distribution`) | Populated (`09-taxonomy-subclasses.png`, `09b-subclass-distribution.png`) |
| **10** | Stage 3 · Topic Classification | `10-prototype-similarity` | Populated (`10-prototype-similarity.png`) |
| **11** | Stage 3 · Topic Classification | `11-cosine-extrapolation` (+ `11b-speech-extrapolation`) | Populated (`11-cosine-extrapolation.png`, `11b-speech-extrapolation.png`) |
| **12** | Stage 3 · Topic Classification | `12-full-zeroshot-pass` | Placeholder (ready to add `.png` / `.webp` / `.svg`) |
