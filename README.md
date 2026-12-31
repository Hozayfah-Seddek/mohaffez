# Mohaffez (المحفز لتلاوة القرآن الكريم)

Bilingual (Arabic RTL / English LTR) static-first website for `mohaffez.com`, hosted on Cloudflare Pages with a zero-database Telegram-to-GitHub publishing and review moderation workflow.

## Highlights
- **Zero Database, Zero Server Cost (\$0/mo):** Static Astro build on Cloudflare Pages + lightweight Pages Functions (`functions/api/`).
- **Bilingual RTL/LTR:** Arabic default (`/`) and English (`/en/`) with CSS logical properties and language-scoped typography (`unicode-range` keeps inline Latin/digits on English fonts inside Arabic copy).
- **Interactive UI:**
  - 3D cylindrical infinite-loop mechanical article selector with typewriter platen knob, live odometer counter, and real 1940 Erika 5 typewriter audio.
  - Spring-physics 3D `rotateY` walkthrough carousel with drag/swipe and progress bars.
  - Native `<dialog closedby="any">` glassy fullscreen image lightbox.
  - Native CSS Cross-Document View Transitions (`@view-transition`).
- **Telegram CMS & Moderation:** Public no-login reviews (protected by Cloudflare Turnstile) and `/article` drafts route through a private Telegram bot; approving commits directly to GitHub via REST API and triggers an automatic Cloudflare Pages rebuild.

## Project Structure
```text
mohaffez/
├── docs/                  # Deployment runbook, sitemap, theme & i18n notes
├── functions/api/         # Cloudflare Pages Functions (reviews + Telegram webhook)
├── public/
│   ├── audio/             # Real typewriter scroll & carriage-return bell clips
│   ├── downloads/         # MohaffezSetup5.66.exe & Islamic companion files
│   ├── fonts/             # Self-hosted local fonts
│   └── media/             # Brand logo, banners, walkthrough slides
├── src/
│   ├── components/        # Views, SideNav, ArticleWheel, WalkthroughCarousel, ImageLightbox
│   ├── content/articles/  # Bilingual Markdown Content Collections (ar/ & en/)
│   ├── data/              # i18n strings & approved reviews.json
│   ├── layouts/           # BaseLayout (RTL/LTR, View Transitions, theme init)
│   ├── pages/             # AR (/) & EN (/en/) routes
│   └── styles/            # Layered Mushaf Beige + Peppermint Mint + Wood Brown tokens
└── .env.example
```

## Local Development
```bash
npm install
npm run dev
```
Build for production:
```bash
npm run build
npm run preview
```

See [docs/deployment.md](docs/deployment.md) for Cloudflare Pages, Turnstile, Telegram Bot, and DNS cutover instructions.

## Credits & Third-Party Licenses
- **Parastoo** font by **Saber Rastikerdar** — [SIL Open Font License 1.1](https://openfontlicense.org/)
- **Lateef** font by **SIL International** — [SIL Open Font License 1.1](https://openfontlicense.org/)
- **Plus Jakarta Sans** font by **Tokotype** — [SIL Open Font License 1.1](https://openfontlicense.org/)
- **JMH Typewriter** font by **Jorge Morón (JMH)** — Personal Use Only (see original font terms; swap for an OFL typewriter font if used commercially)
- **Typewriter Audio** (`public/audio/mech-scroll.mp3`, `public/audio/typewriter-bell.mp3`) adapted from [`File:WWS_Typewriter.ogg`](https://commons.wikimedia.org/wiki/File:WWS_Typewriter.ogg) (1940 Erika 5 typewriter) via Wikimedia Commons — [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- **Mohaffez Windows Application & Content** — Copyright © Mohaffez / SalaamSoft; redistributed here with owner permission.

## License
Site source code is licensed under the [MIT License](LICENSE). Third-party fonts, audio, and application binaries retain their respective licenses listed above.
