# OA Prep

Practice tools for online assessments (trading firms and SWE). Each firm lives in its own folder.

| Folder | Tool |
|---|---|
| [`optiver/`](optiver/) | Optiver OA: all six stages, TraderMath samples, generated easier / harder / full-length sets. See [optiver/README.md](optiver/README.md). |
| [`ramp/`](ramp/) | Ramp SWE (backend) OA: CodeSignal-style progressive coding mocks (banking, file storage) with level-by-level Python tests and reference solutions. See [ramp/README.md](ramp/README.md). Runs locally with Python; not published to Pages. |

## Run locally

Open `index.html` (or `optiver/index.html`) in a browser. No build step.

## Publish with GitHub Pages

`.github/workflows/pages.yml` publishes the root page plus every top-level folder that contains an `index.html`. Turn it on once under **Settings → Pages → Build and deployment → Source: GitHub Actions**. The Optiver tool is then at `https://<user>.github.io/oaprep/optiver/`.

Pages from a private repo needs a paid plan (Pro or Team), and the published URL is still reachable by anyone who has it. See `optiver/README.md` for fully private options.
