# Readback

Readback is a VALORANT rehearsal tool. A coach turns an observation from scouting into a decision a player can practice before the next scrim. It does not predict what an opponent will do.

## Try it

1. On the start screen, make both calls. Open **Compare both calls** to see how the same team plan produces different decisions when the spike is spotted.
2. In **Coach desk**, load an example or write your own brief. Give the player a question, the team plan, and only what they know at the chosen moment. Pick the expected call and optionally add a source link and timestamp for yourself.
3. Create and save the player brief. In another browser profile, choose **Open brief**, import the file, make a call, and save the return.
4. Back in **Coach desk**, open that return. A committed wrong call prompts a replay and discussion; uncertainty prompts a clarification of the signal.

The examples are fictional. No account, team data, or match footage is bundled. The player file contains the question, plan and cue, not the coach's expected answer or source. This is cooperative rehearsal, not an authenticated assessment. A second copy of the same return does not increase the count. If it reuses the same ID with a changed call or role, the original stays.

## Run locally

Use Node.js 22.12+ and npm. From the repo root:

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. For static hosting, run `npm run build` and serve `dist/` over HTTPS. For a repository subpath, build with `npm run build -- --base=./`. Use localhost or HTTPS for browser-generated IDs; do not open the built HTML directly from disk.

## Evidence

Browser tests exercise separate coach and player profiles, the two-cue comparison, and return handling. The app does not establish opponent tendencies, verify source timing, or measure player or coach improvement.

To repeat the return checks, install Playwright for Python in a virtual environment, run `python -m playwright install chromium`, then run `python .qa/integrity.py` from the repo root after building.
