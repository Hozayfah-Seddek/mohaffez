# Mohaffez (المحفز لتلاوة القرآن الكريم)

Commissioned website redesign and rebuild for **Mohaffez**, a Windows desktop companion for daily Qur'an recitation. Built to replace the legacy Google Sites version with a fast, accessible, bilingual (Arabic RTL / English LTR) static-first architecture while preserving all original articles, walkthroughs, and downloadable resources.

- **Redesigned Site:** https://mohaffez.com
- **Original Legacy Site (Archive):** https://old.mohaffez.com

## Architecture & Key Features
- **Static-First Frontend:** Built with Astro 7 and Content Collections for typed bilingual Markdown articles, deployed on Cloudflare Pages.
- **Bilingual RTL/LTR Design System:** Arabic default (`/`) and English (`/en/`) using CSS logical properties, layered light/dark surface elevation, and `unicode-range` scoped typography so inline Latin words and digits render in the English typeface inside Arabic copy.
- **Custom Interactive UI:**
  - 3D cylindrical infinite-loop mechanical article selector with an interactive typewriter platen knob, live odometer counter, and real typewriter audio.
  - Spring-physics 3D walkthrough carousel with pointer drag/swipe and progress indicators.
  - Native `<dialog closedby="any">` glassy fullscreen image lightbox.
  - Native CSS Cross-Document View Transitions (`@view-transition`).
- **Database-Free Publishing & Moderation:** Cloudflare Pages Functions (`functions/api/`) connect Cloudflare Turnstile-protected user reviews and `/article` drafts to a private Telegram bot, committing approved updates directly to GitHub to trigger automated rebuilds.

## Project Structure
```text
mohaffez/
└── website/
    ├── docs/                  # Architecture, route map, and deployment guide
    ├── functions/api/         # Cloudflare Pages Functions (reviews + Telegram webhook)
    ├── public/
    │   ├── audio/             # Typewriter scroll and carriage-return bell samples
    │   ├── downloads/         # Windows installer and companion resources
    │   ├── fonts/             # Self-hosted web fonts
    │   └── media/             # Brand assets, banners, and walkthrough slides
    ├── src/
    │   ├── components/        # Views, SideNav, ArticleWheel, WalkthroughCarousel, ImageLightbox
    │   ├── content/articles/  # Bilingual Markdown collections (ar/ and en/)
    │   ├── data/              # i18n strings and reviews.json
    │   ├── layouts/           # BaseLayout (RTL/LTR, theme init, View Transitions)
    │   ├── pages/             # Arabic (/) and English (/en/) routes
    │   └── styles/            # Design tokens and base stylesheet
    └── .env.example
```

## Local Development
```bash
cd website
npm install
npm run dev
```

Build and preview:
```bash
cd website
npm run build
npm run preview
```

See [website/docs/deployment.md](website/docs/deployment.md) for deployment configuration and environment variables.

## Credits & Third-Party Licenses
- **Parastoo** font by **Saber Rastikerdar** ([SIL Open Font License 1.1](https://openfontlicense.org/))
- **Lateef** font by **SIL International** ([SIL Open Font License 1.1](https://openfontlicense.org/))
- **Plus Jakarta Sans** font by **Tokotype** ([SIL Open Font License 1.1](https://openfontlicense.org/))
- **JMH Typewriter** font by **Jorge Morón** (free for personal / non-commercial use)
- **Typewriter Audio** (`public/audio/mech-scroll.mp3`, `public/audio/typewriter-bell.mp3`) adapted from [`File:WWS_Typewriter.ogg`](https://commons.wikimedia.org/wiki/File:WWS_Typewriter.ogg) via Wikimedia Commons ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/))
- **Mohaffez Windows Application & Original Content:** Copyright © Mohaffez, published here with client permission.

## License
Site source code is licensed under the [MIT License](LICENSE). Third-party fonts, audio, and binaries retain their respective licenses.
