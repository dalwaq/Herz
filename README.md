# HERZ · حِرز

**A printing shop with a soundtrack.** Inspired by ōLE (only love exists).

HERZ turns a photo into a sticker in an artist's style. Digital stickers are always free. People pay for printed items, premium templates (unlocked with lollipops) and corporate orders.

The name means *Herz* (heart) and *حرز* (safekeeping). The idea behind every product is giving.

## Founders

- Dalal Alqattan (@thearchlab)
- Khaled Al Fraih (head of all things tech)
- Shahad Al Wadani (@wadaniart)

## How the business fits together

Printing sits at the centre. Four arms feed it, 25% each:

| Arm | What it covers |
|---|---|
| Tech | App, AI sticker generation, POS |
| Design | Artist vibes, stickers, templates |
| Retail | Story of Space (one-of-a-kind pieces, each with a HERZ story card) |
| Logistics | Transcrate, DHL |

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
site/              The website, ready to publish
  index.html       Home: live feed, all stickers, lollipop packs (10/20/60), Story of Space, EN/ع
  app/             Every app and website screen from the design, English and Arabic, clickable
  app/index.html   List of all the screens
  app/dc-lite.js   Small script that makes the screens interactive
assets/            Lollipop, stickers, Story of Space photo
docs/              Business plan summary and open questions
postcards/         Postcard template and stories (see postcards/template/HANDOFF.md)
stickers/          Notes on the sticker art
website-app/       Links to the design canvas and screenshots
```

The site is a clickable preview. Uploads, AI generation and payments still have to be built.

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
