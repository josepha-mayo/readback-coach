# Readback

Readback is a browser-based coaching rehearsal for VALORANT. A coach can test whether a player makes the right decision with the information they actually heard.

[Try the live demo](https://josepha-mayo.github.io/readback-coach/). Play both fictional rounds as the B anchor. Stay on B both times to see two different follow-ups: rehearse a missing teammate callout, or rehearse acting on a callout the anchor received.

## Run it
Requires Node.js 20.19+ (or 22.12+).

```sh
npm ci
npm run dev
npm run build -- --base=./
```

## Coach workflow
1. Open **Coach desk**. Write the shared player view and plan. For a paired drill, turn on **Compare with and without a callout**, enter that callout and choose the expected decision for each round.
2. Save the brief and load it in a separate browser profile under **Open brief**. It carries the shared cue and planned second-round callout, not the expected answers or the coach's source reference. Lock both calls before exporting the return.
3. In **Coach desk**, open the return. The active brief's identifier and number of decisions must match. Duplicate returns are ignored; a conflicting copy cannot replace the first one. Saved briefs and their returns stay in that browser.

These are local, cooperative files, not authenticated player records. The fictional example is not opponent analysis. Browser tests verify the workflow, not team performance.

## Test
After building, run `python .qa/integrity.py` with Python Playwright and Chromium available. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` if using a local Chromium binary. The test covers paired and single briefs, two browser profiles, wrong-brief and conflicting imports, saved drills, and mobile comparison.

See [AI Showcase](AI_SHOWCASE.md) for how JetBrains Junie contributed regression design. The app code is MIT-licensed; font licenses are under `public/fonts`.
