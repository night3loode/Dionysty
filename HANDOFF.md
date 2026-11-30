# DIONYSTY website: handoff (30 Nov 2026)

Written for the next agent. Read this file and `README.md` before touching anything. It covers what this is, what's live, how to work, how to test, how to ship, and what's left to do.

---

## 1. What DIONYSTY is

- **A private, invitation-only members' club in Delhi NCR.** Villages of 50 people, "never fifty-one". It isn't a dating app.
- **The product is the gatherings.** The first one is **"The First House", Fri 18 – Sun 20 Dec 2026.** The website and app exist to sell that ticket and warm up the bonds between people before they meet. Treat tickets like a rave's: a drop date, tiers, and a ticket that feels like a key.
- **Founder: Dhairya, who goes by "Skepsi".** He's a product and design person who also makes art and music.
  - He reviews everything on an **iPhone in Chrome** and replies with screenshots.
  - He wants things to look *pristine and unique*.
  - He trusts your artistic judgement ("you decide based on your artistic sensibility"), but expects you to map ideas with him before building anything big.
  - Speak plainly. He reads on his phone, so keep replies short.
- **Ways in:**
  - **Starlove** is the Telegram bot and on-site guide ("Say hello").
  - **The member app** is at `/app/`. It talks to the Cloudflare Worker in `worker/`.

## 2. Where everything lives

| What | Where | Who can change it |
|---|---|---|
| **Live site** | https://dionysty.pages.dev (Cloudflare Pages project `dionysty`, production branch `main`, direct upload) | Only the founder, or an agent with Cloudflare access, after "ship it" (see §5) |
| **Code (source of truth)** | this repo, `night3loode/Dionysty` | You: branch → PR |
| **Test site** | https://night3loode.github.io/Dionysty/ (GitHub Pages, published from `main` by `.github/workflows/pages-test.yml`) | Automatic on merge to `main` |
| **Worker backend** (bot, API, D1, cron) | `worker/worker.js` | Deploying needs Cloudflare. Read the README's deploy contract first |
| **Design docs** (docs 09–55) | Founder's claude.ai Project "Dionysty" | Ask the founder if you need one. The essentials are summarised here |

**What's live right now:** Cloudflare deployment `b3fc94e0` (30 Nov 2026, 20:2x IST). It's the One Sky homepage, the story, and the Star Lab. Its files are commit `1a7f1f3` on this branch. The next commit, `a7cd2a5`, only converts paths to relative ones, so the site behaves the same on Cloudflare.

**Rollback targets** (Cloudflare dashboard → Pages → dionysty → Deployments → "Rollback"):
- `b3fc94e0`: the current live site
- `db8c7772`: the site before One Sky (25 Nov)

## 3. Repo layout

```
index.html              homepage. ~2.2 MB single file: inline CSS, JS and base64 images. The story code lives INSIDE it.
app/index.html          member app (login via the Telegram bot; calls the Worker API)
house/index.html        "The First House" event page
assets/                 statues, niches, friezes, hero images (webp/svg)
fx/sky.mjs              One Sky: the WebGL sky behind the whole site (BUILT from src/sky.js)
fx/three.module.js, three.core.js   Three.js 0.187.0, self-hosted (minified)
fx/jsm/...              Three.js post-processing addons, imports rewritten to relative paths
fx/fx.mjs               legacy 3D layer. NOT loaded any more; kept for reference
starlab/                Star Lab II (illustrated, the chosen look) + starlab/v1 (photographic)
src/                    sources for the bundles: sky.js, starlab-lab2.js, starlab-lab1.js, fx-legacy.js
tools/build-fx.mjs      `npm run build`: esbuild src/ → fx/sky.mjs and starlab/*.mjs (relative imports)
tools/serve.mjs         `node tools/serve.mjs 8080 [/Dionysty]`: local server; the prefix mimics GitHub Pages
tools/stage.mjs         copies ONLY the public site into dist/ (never worker/, src/, tools/)
worker/                 Cloudflare Worker (see README: secrets, RETENTION_START, binding contract)
.github/workflows/      pages-test.yml (auto test site), live-cloudflare.yml (manual ship, inert without secrets)
```

**All paths are relative**, so the site works both at `/` and under `/Dionysty/`. Keep it that way: never write `"/fx/…"` or `href="/"`. Inside `app/` and `house/`, use `../`.

## 4. How the homepage works

Layers, back to front:

1. **`canvas#onesky`**, from `fx/sky.mjs`, loaded by `<script id="sky-load">`. It's a fixed canvas at `z-index:-1`, 100lvh tall.
   - It only loads when WebGL2 exists, and is skipped with `?sky=0`.
   - On its first frame it sets `window.__oneSky = true`, adds the class `html.onesky` and fires the `onesky` event.
   - **Performance guard:** if the average frame time is over 45 ms for two 2-second windows, it removes itself. `?skykeep` disables the guard, for headless testing.
   - It pauses when the tab is hidden and handles WebGL context loss.
   - Reduced motion turns off drift, meteors and twinkle.
   - **Scene:** a painted violet galaxy band (strokes, ribbons, wisps, a blue undertone), crisp stars with ✦ sparkles, shooting stars, 3 flat-shaded cel-lit rocks, dust, dark nebulae with lit rims, bloom, light rays from the bloom texture, then a final grade (shoulder, S-curve, vignette, and grain only where there's light, so OLED black stays off).
   - **Camera:** the pitch follows the scroll fraction, with pointer parallax.
   - The art-directed values (`DEF`) are at the top of `src/sky.js`. They come from the Star Lab.
2. **`<style id="onesky-css">`:** `html.onesky{background:#000} html.onesky body{background:transparent}`. Without this, the body background hides the `z-index:-1` canvas. It also contains `#sky,.sky-links{display:none!important}`, which hides the **old page scene**. See the warning below.
3. **The old page script, `<script id="sky-js">`, with `canvas#sky`.** It used to draw a second Starlove, a gold orbit ring and a statue ring. These are now hidden because they duplicated the story (founder, 30 Nov). ⚠️ **Do not delete this script:** it also drives the arch (`#frame`, `#crown`), the header title that changes per section ("At a glance", "The seven Temples"), the `html.sky-on` layout and `window.__dySky` (its debug object). Deleting it broke the page; that was tried and reverted.
4. **The story (`<header class="story" id="meet">`):** a ten-beat presentation inline in `index.html`. Its stage is transparent when `html.onesky` is set, so the One Sky shows through.
   - **Debug API:** `__dyStory.go(n, ms)`, `__dyStory.next()`.
   - **Locking:** `lock(on)` toggles `html.sty-lock` / `html.sty-on`. Then `release()` hands off to the page, and `reenter()` scrolls back into the story.
   - **Autoplay** runs at roughly reading speed. Beat durations are `DW=[7200,5400,8100,6200,5700,6100,5700,4100,4100,4300,5200,6100,0]` ms. Use `?pace=1.2` to slow it down and `?auto=0` to turn it off. Holding pauses it. The progress beads fill via `--f`.
   - After release, the stage fades out as you scroll.
5. **The page sections** ("At a glance", "The seven Temples", one per Temple, …) sit on top of the sky. Their cards are dark panels.
6. **The dock** ("Say hello" + icons), the rail, and the veil used for page transitions.

**Colours:** absolute black `#000` everywhere. The old warm `#0b0604` was replaced globally.

## 5. Workflow: GitHub is where work happens, Cloudflare is live

1. **Branch** from `main`, named after the change and the date (e.g. `sky-2d-fallback-2026-12-02`). **Never push to `main`.**
2. **Change** files. For WebGL work, edit `src/*.js`, then run `npm install && npm run build`.
3. **Test locally** before every PR (see §6).
4. **Open a PR.** Describe what changed, attach phone screenshots, and say what you tested on.
5. **The founder merges.** `pages-test.yml` then publishes `main` to **https://night3loode.github.io/Dionysty/**. He checks it on his iPhone.
6. **Ship to live.** Only after the founder says **"ship it"** for that version, use one of these:
   - **Option A:** he runs *Actions → "Ship to live (Cloudflare Pages)" → Run workflow → type `SHIP`*. This needs the repo secrets `CLOUDFLARE_API_TOKEN` (Pages:Edit) and `CLOUDFLARE_ACCOUNT_ID`. He adds them once. You can't add them.
   - **Option B:** he asks the Claude session that has Cloudflare access through his Chrome to deploy.
   - Either way, the deploy uploads `dist/` from `node tools/stage.mjs`, never the whole repo.

**Not testable on GitHub Pages:** the member app's API calls. The Worker only allows `*.dionysty.pages.dev` origins (`apiCors` in `worker/worker.js`). Without a login, `/app/` redirects to the homepage, which is correct. Allowing `night3loode.github.io` needs a Worker change and a Worker deploy, so ask first.

## 6. Testing (do this every time)

```bash
npm install
node tools/serve.mjs 8701 &               # like Cloudflare (root)
node tools/serve.mjs 8702 /Dionysty &     # like GitHub Pages (sub-path)
```

Use Playwright (Python or Node):
- **Phone 390×844 @2x** is what matters most; also check desktop 1440×900.
- Use **WebKit** as well as Chromium, since the founder's iPhone runs WebKit underneath, even in Chrome.
- Headless Chromium needs `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist` for WebGL. Add `?skykeep` so the performance guard doesn't remove the sky on the slow software renderer.

Check:
- no 4xx responses and no `pageerror`;
- `document.documentElement.classList.contains('onesky')` is true;
- screenshots at story beats 0, 3 and 11 (`__dyStory.go(n,3800)`) and after release (`__dyStory.go(12,4000); __dyStory.next()`), then scroll to 0.35, 0.7, 1.2 and 2.2 viewport heights;
- `/house/`, `/starlab/`, `/starlab/v1/` and `/app/` at both addresses.

**Actually look at your screenshots.** The founder's last bug ("two interfaces combined") was visible in the agent's own preview images and nobody noticed.

**Gotchas we've hit:**
- **No import maps, no CDN scripts.** iOS failed with import maps. Everything is self-hosted.
- **iOS Lockdown Mode disables WebGL entirely.** A black Star Lab on iPhone was that, not a bug. The site must still work without WebGL (see B4).
- A canvas at `z-index:-1` is hidden by any opaque `body` or section background.
- `window.__dySky` already belongs to the old page script. The new sky uses `__oneSky`.
- `index.html` is huge. Edit it with scripts that assert each anchor string occurs exactly once before replacing it.

## 7. The Star Lab (how the sky's look was chosen)

- `/starlab/` is Star Lab II, the illustrated look the founder chose. It has 37 live sliders. "Copy my settings" produces a link with `?s=<base64 JSON>`, so the founder can send an exact look back.
- `/starlab/v1/` is the earlier photographic look.
- Each lab page has an on-screen error box and a WebGL diagnostic.
- **Locked art direction** (founder, 30 Nov): violet space, warm people and House; true black must be visible; low brightness; hand-drawn, illustrated feel; light from *sources*; "dark as beauty" (dark nebulae as shapes with lit rims). The final values are `DEF` in `src/starlab-lab2.js`, and they match `src/sky.js`:
  `exposure .58, base .04, band .82, bandWidth .085, strokes .8, strokeLen .9, swirl .35, ribbons .85, wisps .22, blueUnder .55, stars 6000, gain 1.25, sparkles .4, twinkle .2, meteors .3, rocks 5 (site: 3), glow .45, grain .4, drift .15, parallax 1.4, key .85, cel .85, rim 1.3, rays .45, raysLen .45, dust .3, vignette .85, grade .6, contrast .5, darkNeb 1, darkSize .62, darkRim 1.3, shadowRays .55`.

## 8. Decisions already made (don't re-open without the founder)

- **Colour:** violet space, warm people. The cosmos is black with violet and magenta light and cool white or lilac stars. Everything human (statues, arch, Starlove's petals, people) is sandstone, gold and ivory. Every cosmic star is cool; every *person* is warm gold.
- **People are "star souls":** petals at rest, turning while they talk, a robe when they move.
- **Bonds** are always between two people and form automatically. Offline time counts far more than online time. A **circle** needs at least 7 people.
- **The seven rooms:** Studio, Court, **Garden** (the Lovers), Hearth, Harbour, Courtyard, Forge. These replace the word "Temples" (too culty).
  - ⚠️ The live site **still says "Temples"**. Renaming the copy is decided but not done; confirm wording with the founder before changing it.
- **The Garden's spirits** are the Erotes.
- **Masks and aliases:** "known to the House, masked to each other". Keep your mask or YOLO a new one. Those who know you, see you.
- **Tickets work like a rave's.**

## 9. What's left, in priority order

Statuses: 🔍 mapping · ✅ decided · 🛠 building · 👀 on the test site · 🚀 live.

1. **B4: the 2D fallback that matches.** 🔍 With the old page scene hidden, phones without WebGL2 (including Lockdown Mode) now get **plain black behind the page** once the story ends.
   - Build a 2D canvas version of the same sky: the same seeded star catalogue, halos pre-rendered into sprites, a static painted band.
   - Show it when `__oneSky` never arrives, when the guard gives up, or with `?sky=0`.
2. **Verify the old preview bugs on the new sky** (from the founder's iPhone, 30 Nov):
   - A1, the story → page handoff: should be fixed by One Sky; re-check on the phone.
   - A3, the countdown floating mid-screen.
   - A4, the top statues dimmed by the gradient under the wordmark.
   - A2, two skies: fixed.
3. **B5: restyle everything for the black sky.** Go through the slim arch, the carved band, the statue halos, Starlove, the text cards ("At a glance" still has a brown panel) and the dock and CTA, one by one.
4. **Starlove's iridescent heart and kindling**, rebuilt on the new sky. The old version is `src/fx-legacy.js`, no longer loaded.
5. **B6: performance tiers:** high (bloom), medium (no bloom, baked halos), low (2D). Choose automatically from the first seconds' frame times.
6. **A "Night / Ignite" intensity dial** for the sky (idea).
7. **Meaning layers** (ideas): eclipses = masks, a black hole = the Gate, dark matter = bonds.
8. **Rename "Temples" → rooms** in the copy (decided; wording to confirm).
9. **Tickets and the First House drop** (the business priority). Coordinate with the founder.
10. **Assets** from the image model (asset handoff Part 2: ticket, star soul, the Lovers statue v2, 12 masks, 7 rooms, Tear textures). Re-check each against the new sky.

Keep a short status line per item in your PR descriptions, so the founder can follow along from his phone.
