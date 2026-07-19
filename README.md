# NasdaqistanIntel

A dossier-styled, ICT-flavored Nasdaq analytics desk: a killzone session
map, a fair value gap / order block chart reader, a risk-sizing calculator,
a trade journal, a news wire, and simulated login/register — all static
HTML/CSS/JS, no build step, ready for GitHub Pages.

## Run it locally

Just open `index.html` in a browser. No server, no install, no dependencies.

## Deploy to GitHub Pages

1. Create a new repository on GitHub (public or private — Pages works on both, private repos need a paid plan for Pages).
2. Push this folder's contents to the repo root:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment → Source → Deploy from a branch**, pick `main` and `/ (root)`, then Save.
4. GitHub gives you a URL like `https://<your-username>.github.io/<your-repo>/` within a minute or two.

No config files, no `gh-pages` branch, no CI needed for the basic case — it's plain static files.

## What's real here and what's a demo

- **The dashboard tools** (killzone clock, FVG/order block detection on candles you paste in, the risk calculator, the trade journal) are fully functional in the browser.
- **Login/Register is a demo, not real auth.** There's no backend, so "accounts" are just entries in this browser's `localStorage`. Passphrases are lightly obscured, not properly hashed, and there is zero real security. Don't reuse a real password, and don't present this to other people as a secure login.
- **The News Wire is hand-synced, not live.** The headlines on `news.html` are a snapshot as of the date noted on the page. See the note at the bottom of that page for wiring a real news API — and route it through a serverless function rather than calling the API directly from the browser, since anything in client-side JS on GitHub Pages is publicly visible, keys included.
- **The Privacy Brief is a template**, written to match the site's tone, not a compliance document. Have it reviewed if this site ever handles real user data.

## File structure

```
index.html      Dashboard (killzones, chart, risk calc, journal)
news.html       News wire
login.html      Login (demo auth)
register.html   Register (demo auth)
privacy.html    Privacy policy template
assets/
  style.css     Shared design system
  auth.js       localStorage-based login/register/session
  common.js     Header clock + killzone session strip
  dashboard.js  Candle parsing, FVG/OB detection, chart, risk calc, journal
```

## Customizing

- Colors, type, and the folder-tab nav all live in `assets/style.css` as CSS variables at the top.
- Killzone times are defined in UTC in `assets/common.js` (`NI_ZONES`), currently set for US Eastern Daylight Time — adjust by an hour outside US DST.
- FVG and order block detection logic lives in `assets/dashboard.js` (`niDetectFVG`, `niDetectOB`) if you want to tune the thresholds.

Not investment advice — this is a toolkit for your own analysis, not a signal service.
