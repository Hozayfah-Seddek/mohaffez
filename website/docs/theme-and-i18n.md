# Theme & Bilingual (AR/EN) Architecture

## Surface Elevation Hierarchy (`src/styles/theme.css`)
Darkest page backdrop, lighter cards/side nav, lightest nested surfaces and inputs:

| Layer | Light Mode | Dark Mode | Usage |
|---|---|---|---|
| **Page BG (darkest)** | `#E5D8C0` | `#110E0B` | Main canvas (Mushaf parchment / walnut) |
| **Card BG (lighter)** | `#F3EBDB` | `#1E1914` | Main cards, side nav, article rail |
| **Nested Surface** | `#FBF8F0` | `#2A231B` | Feature tiles, verse tiles, FAQ, reviews |
| **Top Surface (lightest)** | `#FFFFFF` | `#352C22` | Form inputs, carousel frames |
| **Primary (Peppermint/Mint)** | `#256F51` | `#6FD0A7` | Primary CTAs, active nav pill, links |
| **Accent (Wood Brown)** | `#744720` | `#D79C63` | Mechanical pointer/knob, borders, secondary CTAs |
| **Active Article (Cyan)** | `#0B7A8C` | `#38D9F0` | Fixed focus window border and centered title |

## Typography & `unicode-range` Scoping
- **Arabic (`dir="rtl"`, `lang="ar"`):**
  - Headings: **Parastoo** Bold (`700`)
  - Body / UI / Qur'anic text: **Lateef** (`1.5rem`, `line-height: 1.75`)
  - Both Arabic `@font-face` rules are scoped with `unicode-range: U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF;` so inline English words, brand names, and digits render in the English fonts.
- **English (`dir="ltr"`, `lang="en"`):**
  - Headings: **JMH Typewriter**
  - Body / UI: **Plus Jakarta Sans** (`1rem`, `line-height: 1.7`)

## Routing
- Arabic (default): `/`, `/download`, `/articles`, `/articles/[slug]`, `/reviews`
- English: `/en/`, `/en/download`, `/en/articles`, `/en/articles/[slug]`, `/en/reviews`
