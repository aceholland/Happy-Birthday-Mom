<<<<<<< HEAD
# Susmita Dutta — Birthday Tribute Experience

An interactive digital birthday gift dedicated to **Susmita Dutta** (born **8th December 1982**), beginning as a warm Google-inspired search page and unfolding into a 3D flip-book magazine and four interactive rooms.

## Routes & Experiences

1. **Search Homepage (`#/`)** — Warm cream & beige Google-inspired search page. Searching **Susmita Dutta** reveals **`Date of Birth: 8th December 1982`**, which opens the birthday magazine.
2. **The Birthday Times (`#/magazine`)** — Ten-page 3D flip-book with candles, a letter from her kid, fun facts, lessons, reasons to love Mumma, notes about home, redeemable coupons, birthday wishes, and links to a birthday afternoon together. Desktop spreads and single-page mobile navigation.
3. **Mumma’s Mixtape (`#/music`)** — Nine burgundy music players with illustrated iridescent CDs that spin during playback and pause with the audio, built-in melodies, seek and volume controls, and custom audio + cover upload.
4. **The Mumma Memory Club (`#/photobooth`)** — Two-, three-, or four-photo strips and a six-photo contact sheet. Upload multiple images or capture a timed camera series. Reorder photos, choose paper and film tone, add built-in or uploaded stickers, drag or nudge stickers, resize and rotate, and print with a camera ejection animation. Download a full-resolution decorated PNG or open paper printing. Smaller copies are saved in this browser’s scrapbook; download your full-resolution prints to keep them.
5. **Ask Away! ✨ (`#/ask-ai`)** — Warm personal companion chat with photo upload, quick camera capture, read-aloud toggle, Demo Companion mode, and optional live Gemini API connection.
6. **Mumma’s Cricket Club (`#/cricket`)** — Original garden cricket inspired by the one-button Google Doodle: cricket batters, snail fielders, a moving ball, timing-based runs and boundaries, a saved best score, sound controls, pause, and replay. Click the bat or press Space as the ball reaches the batter. Missing a ball ends the innings. Switching tabs pauses the game.

## Running Locally

Because ES modules, microphone access, and camera access require a secure context (`http://localhost` or `https://`), start the included local server:

```bash
npm start
```

Then open [http://localhost:3000](http://localhost:3000).

## Deploying to Vercel

Commit the complete project, including `src/`, `scripts/build.mjs`, and
`vercel.json`, then push it to the repository connected to Vercel. The included
configuration uses **Other** as the framework, runs `npm run build`, and publishes
`dist/`. The build copies both `index.html` and every app asset into that folder.
The local Node server is not needed on Vercel.

To check the production files locally, run `npm run build`, followed by
`npm run preview`. Stop any existing server on port 3000 first, or set `PORT` to
a different port.

If a deployment shows a blank page, check that `/src/main.js` and
`/src/styles/base.css` load on the deployed URL. Deploying only `index.html`
omits the application and stylesheets. After pushing this configuration, use
the new Vercel deployment; redeploying an older commit will not include the fix.

## Checks

Run `npm test` for batting timing and printable photo layout checks. Camera access is optional and requested only after clicking **Open camera**. Add your personal photos, music, and writing in `src/config.js` or use the room upload controls. Custom sticker files and the exact print reference can be added when supplied.
=======
# Happy-Birthday-Mom
>>>>>>> d31d2277776724a10edbc8c8cf606a1e732c0568
