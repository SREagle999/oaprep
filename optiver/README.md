# Optiver OA Prep

A browser-based practice tool for the six stages of the Optiver online assessment. Each stage runs on its own with four sets:

| Set | What it is |
|---|---|
| Easier | Warm-up questions, newly generated each attempt |
| TraderMath sample | The TraderMath free preview: same questions, prices and options (captured 1 Dec 2026) |
| Harder | Multi-step problems and traps, newly generated each attempt |
| Full mock | Full-length test at real size and timing, newly generated each attempt |
| Games, EV & variance (Beat The Odds only) | Stopping games, expected products and exponential payouts, re-roll decisions, standard deviations, random walks on lines and polygons, and dice/card/digit counting, modelled on candidate-reported 2026/27 sets; newly generated each attempt |

| Stage | Format | Scoring |
|---|---|---|
| 1. Beat The Odds | Multiple-choice probability, 90 s per question | +1 / −1 / 0 skip |
| 2. NumberLogic | Next term in a sequence, one clock for the set, skips return | +1 / −1 / 0 skip |
| 3. Likelihood-list | Rank 3 statements, 90 s per question, auto-submits | 1 point for the exact order |
| 4. Intervals | Lower and upper bound | lower ÷ upper if the true value is inside, else 0 |
| 5. Orderbooks | Tap prices to build a zero-inventory, positive-cash arbitrage | 1 point per valid arbitrage |
| 6. Zap-N | 9 games × 3 levels, plus a 4-game battery | Per-game metrics |

Every result screen has a question-by-question review: the correct answer, what mistake your pick corresponds to, numbered working, a faster in-test method and the trap to avoid. Each stage adds its own picture of the answer: operation chains for NumberLogic, ranked probability bars for Likelihood-list, a number line and width-vs-score table for Intervals, and a trade ticket with net positions for Orderbooks. Zap-N games end with what the game measures, a reading of your numbers and a round-by-round log. Best scores are saved in the browser's `localStorage` only; nothing is sent anywhere.

Not affiliated with Optiver or TraderMath. The TraderMath sample questions are reproduced for personal practice; keep the repo private if you host it.

## Run it

No build step and no dependencies. Any of these work:

- **Double-click `index.html`.** Everything runs from disk.
- **Local server:** `python3 -m http.server 8000`, then open http://localhost:8000.
- **Single file:** `python3 tools/build_single_file.py` writes `dist/optiver-oa-prep.html`, one self-contained file you can open or send anywhere.

Fonts load from Google Fonts when online; system fonts are used offline.

## Hosting privately

Pick based on who should be able to open it:

1. **Just you, no hosting:** keep the repo private, clone it, open `index.html`. This is the only fully private option on a free GitHub account.
2. **GitHub Pages (Pro / Team plan):** Pages works from private repos on paid plans, but the published site URL is still public to anyone who has it. Truly access-controlled Pages needs an organization on GitHub Enterprise Cloud.
   - Settings → Pages → Build and deployment → Source: **GitHub Actions**. The workflow at the repo root (`.github/workflows/pages.yml`) deploys on every push to `main`.
   - On Enterprise Cloud, also set Settings → Pages → Visibility to **Private**.
3. **Password-protected hosting with a private repo:** connect the repo to Cloudflare Pages (put Cloudflare Access in front of it) or Netlify / Vercel (password protection on their paid tiers). Build command: none. Output directory: `/`.

## Project layout

```
index.html              page shell, loads styles and scripts in order
styles.css              all styling (light and dark themes)
js/core.js              utilities, home screen, exam runner, timers, results, storage
js/games-ev.js          stage 1 games / EV / variance generators (loaded before beat-the-odds.js)
js/beat-the-odds.js     stage 1 question generators + TraderMath sample
js/number-logic.js      stage 2
js/likelihood-list.js   stage 3 (Markov graphs, forecast charts, tables, dice)
js/intervals.js         stage 4
js/orderbooks.js        stage 5 (arbitrage board generator)
js/zap-n.js             stage 6 games
js/app.js               hash router and boot (loaded last)
tools/build_single_file.py   bundle into dist/optiver-oa-prep.html
tools/test_generators.py     stress-test every generator's answer keys
tools/test_ui.py             click through every stage, set and game
tools/test_reviews.py        render every post-game review with right, wrong and skipped answers
```

Scripts are plain classic `<script>` files that share globals, so the load order in `index.html` matters: `core.js` first, `app.js` last.

## Adding or changing questions

Each stage registers itself with `TESTS.push({...})`. Inside a stage file:

- `easy`, `med`, `hard` are arrays of generator functions. Each call returns one question object. Add a function to an array to add a question family.
- `SAMPLE` holds the fixed TraderMath set.
- `make(variantKey)` chooses which generators fill each set; `variants` sets counts, timing (`perQ` or `total`) and the briefing text.
- `view`, `grade` and `review` render a question, score a response and show the worked answer.
- Explanations are objects `{steps:[...], fast, trap}` rendered by `explain()` in `core.js`. In Beat The Odds, distractors are passed as `[value, reason]` pairs so the review can say which mistake each wrong option comes from.

Use `rnd()`, `ri(a,b)`, `pick()` and `shuffle()` from `core.js` rather than `Math.random()` so seeded sets (like the sample Intervals grid) stay reproducible.

## Tests

```
pip install playwright
python -m playwright install chromium
python3 tools/test_generators.py   # thousands of generated questions, checks every answer key
python3 tools/test_ui.py           # full click-through; screenshots in tools/screens/
python3 tools/test_reviews.py      # every review screen with right / wrong / skipped answers, plus each Zap-N breakdown
```

Both exit non-zero on failure. Set `CHROME_PATH=/path/to/chrome` to use an installed Chrome.

## Notes on accuracy

- TraderMath doesn't publish the penalty for NumberLogic's negative marking; this tool uses −1.
- Intervals scoring (lower ÷ upper) follows candidate reports of the real test; TraderMath doesn't state its rule.
- The sample Intervals grid is generated here, and the sample Likelihood-list profit chart is redrawn from TraderMath's picture.
- TraderMath has no fixed Zap-N sample; the Standard level follows its game descriptions.
