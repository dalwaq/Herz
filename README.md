# HERZ · حِرز

**A community driven printing shop with a soundtrack.** 

HERZ turns a photo into a sticker in an artist's style. Digital stickers are always free. People pay for printed items, premium templates (unlocked with lollipops) and corporate orders.

The name means *Herz* (heart) and *حرز* (safekeeping). The idea behind every product is giving.

## Founders

- Dalal Alqattan (@thearchlab)
- Najla Al Nafisi (@thestory.ofspace)


## How the business fits together

Printing sits at the centre. Four arms feed it, 25% each:

| Arm | What it covers |
|---|---|
| Tech | App, AI sticker generation, POS |
| Design | Artist vibes, stickers, templates |
| Retail | Story of Space (one-of-a-kind pieces, each with a HERZ story card) |
| Logistics | TBD, DHL |

Flow: Tech → Design → **Print it** (centre) ← Retail. Logistics ships pieces to Retail. Nothing is made in-house: HERZ designs, sells and manages, and partners print, make and deliver.

## Designs (Claude design canvas)

All screens live on one canvas: https://claude.ai/artifact/Krf7Mx957PXEATzfbcF9nk

| Page | What's on it |
|---|---|
| App | Splash, live feed, photo access, create, generated sticker, checkout, Story of Space, log in |
| Website | The same flow for desktop, with a top menu (Log in · Live feed · Story of Space · Create · EN/ع) |
| App · عربي | Arabic app screens, right-to-left |
| Website · عربي | Arabic website pages, right-to-left |

Key design decisions:
- **Brand:** green #7B8A72 (measured from the logo artwork as about #777E6F, near RAL 7033), burgundy حِرز logo, heart-with-heartbeat motif. The beat plays once when a page opens.
- **Free vs paid:** the circle sticker template is always free. Every other template (postcards, envelopes) costs 5 lollipops.
- **Login only when needed:** save to library, share to the live feed, and checkout (with a guest option).
- **Soundtrack:** links to the HERZ Spotify playlist.

## Lollipops (in-app currency)

| Pack | Price |
|---|---|
| 10 lollipops | 1.110 KD |
| 20 lollipops (most popular) | 2.110 KD |
| 60 lollipops | 6.110 KD |

In the phone apps, Apple and Google require their own in-app purchase system for digital unlocks and take 15–30%. On the website, payment can go through KNET or card.

## This repo

```
src/               The website: React + TypeScript (strict), Vite, Tailwind CSS, Framer Motion
  pages/           Home (live feed), Upload, Create, Sticker, Print, Log in, Story of Space
  components/      Header, heart logo, lollipop sheet, sticker frame, buttons, toasts
  i18n.tsx         English and Arabic text (Arabic switches the page to right-to-left)
convex/            Backend on Convex: stickers and photo uploads, live feed, lollipops, print orders
  catalog.ts       Products, lollipop packs and prices, shared by the backend and the site
public/img/        Lollipop, stickers, Story of Space photo
site/              The earlier static preview (still what GitHub Pages and Netlify publish)
assets/            Lollipop, stickers, Story of Space photo
docs/              Business plan summary and open questions
postcards/         Postcard template and stories (see postcards/template/HANDOFF.md)
stickers/          Notes on the sticker art
website-app/       Links to the design canvas and screenshots
```

### Running the website

Needs [Bun](https://bun.sh).

```
bun install
bunx convex dev     # first time: signs in to Convex, pushes the backend, writes VITE_CONVEX_URL to .env.local
bun run dev         # http://localhost:5173
```

`bun run typecheck` checks the site and the backend; `bun run build` writes the site to `dist/`.

### Drawing stickers from a description (ImagineArt)

On the upload page, visitors can describe a sticker instead of uploading a photo, and it is drawn in DQ's style by the [ImagineArt API](https://api.imagine.art/v1/models). The key stays on the server: the browser never sees it.

1. Make an API key in your ImagineArt account.
2. Open `.env.local` in the project folder (it is git-ignored, so the key is never committed) and add a line: `IMAGINE_API_KEY=your-key`
3. Run `bun run imagine:test` to generate one test image and print its URL.
4. Run `bun run imagine:key` to copy the key to your Convex deployment, where the site's backend reads it. Run it again whenever you change the key, and once more for the production deployment (`bunx convex env set IMAGINE_API_KEY ... --prod`) when you go live.

The code: `convex/imagineArt.ts` has the reusable `generateImage(prompt, options)` (start, check status every 2 seconds, timeout, clear errors for a bad key, no credits and rate limits). `convex/imagine.ts` adds DQ's style to the visitor's description; edit `DQ_STYLE` there to tune the look. Drawings count against the same daily limits as photo restyles.

### What works and what doesn't yet

- **Works:** uploading a photo, choosing a template, occasion, vibe and text, unlocking templates with lollipops, sharing to the live feed (updates for everyone in real time), saving to your library, placing a print order, English and Arabic.
- **Preview only:** buying lollipops adds them without charging. Print orders are saved as *pending payment*; KNET or card payment still has to be connected.
- **Not built yet:** sign-in (visitors are anonymous; each browser keeps its own key), AI styling of the photo (the photo is shown framed in the chosen template and vibe colour).

## Publishing the site

**GitHub Pages:** on github.com open the repo's Settings › Pages, and under Build and deployment set Source to **GitHub Actions**. The workflow in `.github/workflows/pages.yml` then publishes `site/` on every push to `main`, at https://dalwaq.github.io/Herz/.

**Netlify (optional):** connect this repo to Netlify (Add new site → Import from GitHub); `netlify.toml` publishes `site/`. For a custom domain, at GoDaddy set the `@` A record to `75.2.60.5` and the `www` CNAME to the Netlify address.

## Fonts

The Arabic design tries Madani Arabic (DEMO). Earlier tries were Resalaty and Kidzhood. Demo fonts need a commercial licence before launch. Madani is not included here.

## Related documents (Claude)

- Business Plan: https://claude.ai/artifact/VDsZ3P2CVVaztaetbPSU9W
- Feasibility: https://claude.ai/artifact/RHs6txqbonm5payVMhoRkz
- Pricing & Product Notes: https://claude.ai/artifact/WZXTsjYkWn6wLoX9StjUfQ
- Price Point Projections: https://claude.ai/artifact/F2a1j15v6AwvR2vA2W2yVH
