# Nutflick Theme — Design System

The single source of truth for visual & code conventions in `@kartmint/theme-nutflick`. Point new chats here when working on this theme.

> **Visual identity:** editorial almanac. Warm artisan palette (terracotta primary, forest secondary, saffron accent), Instrument Serif italic accents over Inter body text, mono eyebrows, BEM class names, real product photography. Hand-written, not over-designed.

---

## Table of Contents

1. [CSS Architecture](#css-architecture)
2. [Palette](#palette)
3. [Typography](#typography)
4. [Spacing, Radii, Shadows, Motion](#spacing-radii-shadows-motion)
5. [Layout](#layout)
6. [Semantic Type Classes](#semantic-type-classes)
7. [Buttons & Tags](#buttons--tags)
8. [Header & Footer](#header--footer)
9. [Section Patterns](#section-patterns)
10. [Components](#components)
11. [File Map](#file-map)
12. [Adding a New Section](#adding-a-new-section)
13. [Don'ts](#donts)

---

## CSS Architecture

**Hybrid: BEM custom CSS + Tailwind v4 utility tokens.**

The prototype was hand-written semantic CSS (BEM, CSS variables). This theme ports it verbatim and additionally exposes the same tokens via Tailwind v4's `@theme` block. So both `var(--terracotta-500)` and `bg-terracotta-500` work.

- **Use BEM** for the design's structural classes (header, hero, harvest grid, reels, postcards, FAB, modal). They're opinionated, multi-state, and live in dedicated CSS files.
- **Use Tailwind utilities** for incidentals (one-off spacing, hover states, small new components). Tokens (`bg-terracotta-500`, `text-ink-900`, `font-display`) all available.

Order of imports in `styles.css`:
```css
@import "tailwindcss";   /* must be first */
@theme { /* token block — see styles.css for full list */ }
@import "./tokens.css";  /* :root vars (mirrors @theme) */
@import "./base.css";
@import "./header-footer.css";
@import "./sections.css";
@import "./buy-again.css";
```

---

## Palette

All colors are defined as both CSS vars (`--terracotta-500`) and Tailwind utilities (`bg-terracotta-500`, `text-terracotta-500`).

### Terracotta (primary — CTAs, italic accents, links)

| Token | Hex | Use |
|---|---|---|
| `terracotta-50`  | `#faf3ed` | Lightest tint |
| `terracotta-100` | `#f3e3d3` | Hero gradient end, tag fills |
| `terracotta-200` | `#e8c5a4` | Stage gradient mid |
| `terracotta-300` | `#db9f72` | Stage gradient end |
| `terracotta-400` | `#cc7d4f` | Hover states |
| **`terracotta-500`** | **`#b85c2e`** | **Primary brand color, eyebrows, italic accents** |
| `terracotta-600` | `#9d4a23` | Primary hover, deeper accents |
| `terracotta-700` | `#7d3a1c` | Strong contrast |
| `terracotta-800` | `#5c2a14` | Deep |
| `terracotta-900` | `#3a1a0d` | Deepest, on-dark backgrounds |

### Forest (secondary — pistachio leaf, recipe panel, badges)

| Token | Hex | Use |
|---|---|---|
| `forest-100` | `#dde6d0` | Harvest card "forest" bg |
| `forest-200` | `#b8c99a` | Mid tones |
| `forest-300` | `#8aa564` | Soft accents |
| **`forest-500`** | **`#4a5e30`** | **Recipe visual panel, badges** |
| `forest-700` | `#2d3a1c` | Reel gradient deep stop |
| `forest-800`–`900` | — | Deep dark |

### Saffron / Turmeric (accent — sparingly)

| Token | Hex | Use |
|---|---|---|
| `saffron-300` | `#f4c75a` | **Hero stamp, pulse dot, footer headers** |
| `saffron-500` | `#e0a330` | Buttons, dot accents, FAB icon |
| `saffron-700` | `#a3741b` | Deep highlight |

### Berry (figs, dates, sale tags)

| `berry-500` | `#8b2e3a` | Berry tag, recipe ingredient dot |
| `berry-700` | `#5a1d25` | Deep berry |

### Cream / Parchment (surfaces — never pure white)

| Token | Hex | Use |
|---|---|---|
| **`cream-50`**  | **`#fbf8f3`** | **Default page background** |
| `cream-100` | `#f5efe5` | Card / inset bg, harvest "cream" variant |
| `cream-200` | `#ebe2d2` | Hover / pressed surface |
| `cream-300` | `#d8c8ad` | Divider on cream |

### Ink (warm-tinted neutrals — NOT pure gray)

| Token | Hex | Use |
|---|---|---|
| `ink-100` / `ink-300` | `#e8e0d3` / `#b9ad97` | Subtle / disabled |
| **`ink-500`** | **`#7a6f5d`** | **Muted body text** |
| **`ink-700`** | **`#4a4236`** | **Body text** |
| `ink-800` | `#2f2a22` | Strong body |
| **`ink-900`** | **`#1a1610`** | **Headlines, footer, top strip, primary buttons** |

### Semantic aliases (use these in components when possible)

```
--color-bg            → cream-50
--color-bg-elevated   → #ffffff
--color-bg-inset      → cream-100
--color-fg            → ink-700
--color-fg-strong     → ink-900
--color-fg-muted      → ink-500
--color-primary       → terracotta-500
--color-primary-hover → terracotta-600
--color-secondary     → forest-500
--color-accent        → saffron-500
--color-border        → cream-300
--color-border-strong → ink-700
```

---

## Typography

### Families

```css
--font-display: 'Instrument Serif', 'Cormorant Garamond', serif;  /* headlines, italic accents */
--font-sans:    'Inter', system-ui, sans-serif;                   /* body, lead */
--font-mono:    'JetBrains Mono', monospace;                      /* eyebrows, badges, prefixes */
```

Loaded via Google Fonts CDN in `BaseLayout.astro`.

Tailwind utilities: `font-display`, `font-sans`, `font-mono`.

### Type scale

| Token | Rem | Px |
|---|---|---|
| `--text-2xs` | 0.6875 | 11 |
| `--text-xs`  | 0.75   | 12 |
| `--text-sm`  | 0.875  | 14 |
| `--text-base`| 1.0    | 16 |
| `--text-lg`  | 1.125  | 18 |
| `--text-xl`  | 1.375  | 22 |
| `--text-2xl` | 1.75   | 28 |
| `--text-3xl` | 2.25   | 36 |
| `--text-4xl` | 3.0    | 48 |
| `--text-5xl` | 4.0    | 64 |
| `--text-6xl` | 5.5    | 88 |
| `--text-7xl` | 7.5    | 120 (hero editorial) |

Headlines use `clamp()` between `text-2xl` and `text-7xl` for fluid responsiveness — see `.h-hero__title`, `.t-section`.

### Line heights

```
--lh-tight: 0.95   /* hero */
--lh-snug: 1.1     /* display, section title */
--lh-normal: 1.5   /* body */
--lh-relaxed: 1.65 /* lead */
```

### Weights

`400` (regular), `500` (medium), `600` (semibold), `700` (bold).
Display font uses 400 only — italic = `font-style: italic`, not a separate weight.

---

## Spacing, Radii, Shadows, Motion

### Spacing scale (4-base)

`--space-1`…`--space-32` → `0.25rem`, `0.5rem`, `0.75rem`, `1rem`, `1.25rem`, `1.5rem`, `2rem`, `2.5rem`, `3rem`, `4rem`, `5rem`, `6rem`, `8rem`.

Use Tailwind's spacing scale (`p-4`, `mt-8`) interchangeably.

### Radii

```
--radius-sm:   2px    /* tiny accents */
--radius:      4px    /* default — restrained */
--radius-lg:   8px    /* cards, panels */
--radius-pill: 9999px /* tags, badges, FAB */
```

### Shadows (warm-tinted, NOT pure black)

```css
--shadow-sm: 0 1px 2px  rgba(58, 26, 13, 0.06);
--shadow:    0 2px 8px  rgba(58, 26, 13, 0.08);
--shadow-md: 0 8px 24px rgba(58, 26, 13, 0.10);
--shadow-lg: 0 24px 48px rgba(58, 26, 13, 0.14);
```

Pure black `box-shadow` is a smell — always use the warm RGB.

### Motion

```
--ease:      cubic-bezier(0.22, 1, 0.36, 1)
--dur-fast:  120ms
--dur:       220ms
--dur-slow:  420ms
```

Hover transforms on cards: `translateY(-4px)` to `-2px` with `scale(1.01–1.06)`. Never bouncy — use the cubic above.

---

## Layout

```
--container-max:    1320px
--container-narrow: 920px
--header-height:    80px
--rule:        1px solid var(--color-border)
--rule-strong: 1px solid var(--ink-900)
```

Container helpers:
```html
<div class="container">…</div>          <!-- 1320 max, 24px gutter -->
<div class="container container--narrow">…</div>  <!-- 920 max -->
```

Section vertical rhythm: `.section { padding: 96px 0 }`, `.section--tight { padding: 64px 0 }`. Mobile: `padding: 56px 0`.

Section heads use `.section__head` (1fr auto grid: title left, lead right).

Eyebrow rows: `<div class="eyebrow-row"><span class="t-eyebrow">— Section 01 / X</span><span class="eyebrow-row__num">META</span></div>` — auto-flexes a hairline rule between them.

---

## Semantic Type Classes

Prefer these over ad-hoc styling. Defined in `base.css`.

| Class | Family | Size | Use |
|---|---|---|---|
| `.t-hero`     | display | clamp(3.5rem, 11vw, 7.5rem) | Hero only |
| `.t-display`  | display | clamp(2.5rem, 6vw, 4rem)    | Marketing display |
| `.t-section`  | display | clamp(2rem, 4vw, 3rem)      | Section titles |
| `.t-h3`       | display | text-2xl                    | Subheads |
| `.t-eyebrow`  | mono    | text-2xs                    | Section labels (with `—` prefix) |
| `.t-body`     | sans    | text-base                   | Body |
| `.t-lead`     | sans    | text-lg                     | Lead paragraphs |
| `.t-small`    | sans    | text-sm                     | Small body |
| `.t-2xs`      | —       | text-2xs                    | Micro labels |
| `.t-mono`     | mono    | text-xs                     | Inline mono |
| `.t-muted`    | —       | —                           | `color: ink-500` modifier |
| `.t-strong`   | —       | —                           | `color: ink-900; font-weight: 600` |

**Italic accent rule**: in display headings, the last 1–2 words go in `<em>` and become `font-style: italic; color: terracotta-600`. This is the brand's signature gesture. Apply via the section's `titleHtml` config or hard-coded.

```html
<h2 class="t-section">This week's<br /><em>arrivals.</em></h2>
```

**Eyebrow conventions:**
- Always start with `—` (em dash) and a space.
- All caps, mono font, letter-spacing 0.18em.
- Use section number + name: `— Section 01 / Just Harvested`.

---

## Buttons & Tags

### Buttons

Single class `.btn` plus a variant.

```html
<a href="…" class="btn btn--primary btn--lg">Shop the harvest <svg class="arrow">…</svg></a>
```

| Variant | Bg → Hover | Text |
|---|---|---|
| `btn--primary`    | `ink-900` → `terracotta-600` | `cream-50` |
| `btn--terracotta` | `terracotta-500` → `terracotta-600` | white |
| `btn--outline`    | transparent (1px ink-900 border) → ink-900 | `ink-900` → `cream-50` |
| `btn--ghost`      | transparent → `cream-200` | `ink-900` |

Sizes: `btn--sm` (10/16, text-xs), default (14/22, text-sm), `btn--lg` (18/28, text-base).
`btn--full` for full width.

Arrow icon convention: `<svg class="arrow">…</svg>` — translates 3px on hover via `.btn:hover .arrow`.

### Tags / chips

```html
<span class="tag tag--saffron">New harvest</span>
```

Variants: `--saffron`, `--forest`, `--terracotta`, `--ink`. Default is cream-100/ink-800/cream-300 border.

Pill shape (`border-radius: pill`), mono font, text-2xs, tracking 0.12em, uppercase.

---

## Header & Footer

### Header (`.site-header`)

- Sticky, cream-50, hairline bottom border.
- Layout: logo (left) — nav (center, gap 28px) — actions (right, gap 16px).
- Active nav link: terracotta-600 underline (1px, -2px below).
- Icons: 40×40 buttons, `border-radius: pill`. Hover: `cream-200` bg.
- Cart badge: 18×18 terracotta-500 circle with mono text, top-right.
- Mobile (≤720px): nav hidden, icons remain.

### Top strip (`.topstrip`)

- Above header. ink-900 bg, cream-50 text.
- Mono, text-2xs, uppercase, tracking 0.18em.
- Saffron-300 highlight on inline `<span>` (e.g., "₹999").
- Driven by `ANNOUNCEMENT_ITEMS` in `store_settings`.

### Footer (`.site-footer`)

- ink-900 bg, cream-300 text.
- 4-col grid: brand (2fr) + 3 link cols (1fr each). Mobile: 1-col.
- Column headers: mono, text-2xs, saffron-300, uppercase tracking 0.18em.
- **Giant outlined wordmark**: `<div class="site-footer__giant"><em>Nutflick</em></div>` — clamp(5rem, 16vw, 14rem), `-webkit-text-stroke: 1px ink-700`, transparent fill, italic. Defining brand gesture.
- Bottom strip: mono, copyright + locations.

---

## Section Patterns

### Editorial almanac (Hero)

- **Two-panel split** (1.05fr / 1fr, min-height 720px). Mobile stacks.
- Left: editorial masthead row (3-up: name / volume / location), big italic title, lead, primary CTA, metrics row (3 stats).
- Right: cream→terracotta gradient panel (configurable theme), centered product image with subtle drop-shadow, **saffron stamp** (130px circle, rotated -12deg, bobs gently), sticky-note product card overlay (bottom-left, ink-900 1px border + 4px-offset shadow), dot pagination (bottom-right).
- Auto-rotates every 4500ms; click dots to jump.

### Editorial scroller (Marquee Strip)

- ink-900 bar (cream / forest variants), terracotta-500 label badge (left, with optional pulsing saffron dot).
- Items scroll right→left, display-italic font, text-2xl. Loop = duplicate items, `translateX(-50%)` keyframe.
- Speed: slow (80s) / normal (50s) / fast (28s).

### Card grid (Harvest)

- 4-col (3 at ≤1024, 2 at ≤720). 24px gap.
- Card: aspect-1 media area (rounded-lg, configurable bg variant `cream/forest/terra/saffron`), product image at 78% with hover scale+rotate, optional editorial tag (top-left), hover-reveal add button (bottom-right, ink-900 circle).
- Info below: cat (mono eyebrow) → italic display name → price/weight row split by hairline rule.

### Cinematic media (Reels)

- ink-900 background section with massive italic "reels." word as decorative bg (clamp 10rem-22vw-18rem, ink-800 color).
- 5-up grid (asymmetric 1.4-1-1.2-1-1 ratio, 560px tall). Reflows to 3-col then 2-col.
- Each reel: gradient background variant (`saffron/forest/terra/berry/cream`) on top of the actual video preview (blurred + multiply blend), bottom gradient overlay for legibility, top-left "Live" pulse badge, top-right view count, centered play button (frosted glass), bottom caption + product chip + slide-up shop-now bar.

### Editorial split (Recipe)

- 2-col layout: left visual panel (forest/terra/cream/ink bg, square aspect, holds blog post's featured image), right copy.
- Right: eyebrow → italic title → lead (post excerpt) → TipTap body rendered editorially (chips for `<ul>`, Roman steps for `<ol>`, italic display accents for `<strong>`) → CTA button.
- Convention: `<ul>` items become ingredient chips with rotating dot colors (terracotta → forest → berry → saffron via `:nth-child(4n)`).

### Mailroom feel (Postcards)

- 3-col grid of testimonials. Mobile: 1-col.
- Each card slightly rotated (-1.5deg / +0.6deg / -0.8deg) for handwritten feel.
- Stamp: top-right, 60×70 terracotta-500 with white dashed inner border and outline (postcard-stamp aesthetic).
- Quote: large italic display text (text-2xl), italic terracotta accents on key words.
- Signature: italic display, terracotta-600, dashed top border above meta line (mono, text-2xs).

### Slide-up bar (Buy Again)

- Fixed bottom-center panel (z-60, max-w 760px), cream-50 with 1px ink-900 border, warm shadow. Slides up 360ms on data load.
- Head: terracotta eyebrow ("— Buy again, *Name*") + italic display title ("Restock the *regulars.*") with inline meta ("N items from your last order") + 36px close button.
- Rail: horizontal scroll of `.ba-pill` chips. Each chip = 40px round thumb + name (sans, text-2xs) + italic terracotta price + reveal-on-hover ink-900 plus icon. Click chip = add one.
- Foot: ink-900 pill button "Add all N to cart →" (hover terracotta-600, success state forest-500) on the left, italic terracotta history link on the right.
- Mobile: meta hides, foot stacks, pill plus icons stay visible (no hover reveal).

---

## Components

### `<ProductCard product={p} variant="harvest" | "buy-again" />`

Single source of truth for product cards. Props:

```ts
product: ProductWithDetails;
variant: "harvest" | "buy-again";
r2Url: string;
// harvest only:
tag?: string;
tagColor?: "ink" | "saffron" | "berry" | "forest" | "terracotta";
bgVariant?: "cream" | "forest" | "terra" | "saffron";
// buy-again only:
lastOrdered?: string;
timesOrdered?: number;
```

Don't duplicate card markup in section components — extend ProductCard if a new variant is needed.

### Display fragments (NOT cards)

These are inline in their parent sections (intentional — different markup, different concerns):

- **Hero sticky-note** (`.h-hero__product-card`) — minimal {cat, italic name, price} on a 1px-bordered cream box with 4px-offset shadow.
- **Reel product chip** (`.reel__product`) — pill with tiny thumb + name + italic terracotta price.

---

## File Map

```
packages/theme-nutflick/
├── DESIGN_SYSTEM.md            ← this file
└── src/
    ├── registry.ts             ← 7 section types' admin schema
    ├── index.ts                ← public exports
    ├── types.ts                ← NavItem, ProductWithDetails, BlogPost, etc.
    ├── icons.ts                ← ICON_MAP + ICON_OPTIONS for repeater fields
    ├── css/
    │   ├── styles.css          ← entry: @import "tailwindcss" + @theme + sub-imports
    │   ├── tokens.css          ← :root vars (palette, type, spacing, etc.)
    │   ├── base.css            ← resets, container, semantic type, buttons, tags
    │   ├── header-footer.css   ← .site-header, .site-footer, .topstrip
    │   ├── sections.css        ← all 6 home sections + .bcard (used by ProductCard buy-again variant)
    │   └── buy-again.css       ← .ba-bar + .ba-pill (slide-up bar)
    ├── layouts/
    │   └── BaseLayout.astro    ← head, fonts, top strip, Nav, slot, Footer
    ├── components/
    │   ├── Nav.astro           ← header — logo + main-menu nav + icons
    │   ├── Footer.astro        ← footer — brand col + nav cols + giant wordmark
    │   ├── ProductCard.astro   ← shared card (harvest / buy-again variants)
    │   └── SectionRenderer.astro  ← type-keyed dispatch to section components
    ├── sections/
    │   ├── HeroAlmanac.astro   ← hero_almanac
    │   ├── MarqueeStrip.astro  ← marquee_strip
    │   ├── HarvestGrid.astro   ← harvest_grid
    │   ├── VideoReels.astro    ← video_reels
    │   ├── RecipeCard.astro    ← recipe_card (consumes blog_post resolved data)
    │   ├── Postcards.astro     ← postcards
    │   └── BuyAgain.astro      ← buy_again (mounts the React island)
    ├── islands/
    │   └── BuyAgain.tsx        ← FAB + bottom-sheet modal (React)
    └── templates/
        ├── CmsPage.astro       ← runs SectionRenderer over resolved sections
        └── (other templates stubbed)
```

Asset paths:
- Logo: `/logo.png` (in `apps/store-base/public/`); `LOGO_IMAGE_KEY` in store_settings overrides.
- Favicon: `/favicon.png`.
- Product images: R2-hosted; resolved via `${PUBLIC_R2_URL}/${imageKey}`.

---

## Adding a New Section

1. **Create the component** under `src/sections/MySection.astro`. Take `{ config, data }` props.
2. **If it needs server-resolved data** (products, blog post, etc.), declare `dataRequirement: { kind: "..." }` in the registry. Available kinds: `products`, `categories`, `hero_products`, `product_videos`, `blog_post`. To add a new kind, also add a resolver in `apps/store-base/src/lib/pages.ts` and extend `DataKind` in `theme-contracts/src/types.ts`.
3. **Register in `src/registry.ts`** with type, label, description, icon, fields.
4. **Wire it in `src/components/SectionRenderer.astro`** — import + add to the `components` map.
5. **Style in `src/css/sections.css`** — use BEM (`.my-section`, `.my-section__title`), reference design tokens via CSS vars.
6. **Eyebrow conventions**: always editorial — `<span class="t-eyebrow">— Section 0X / Title</span>`.

---

## Don'ts

- ❌ **No SVG nut illustrations.** All "nut bowl" art from the prototype is replaced with real product photography.
- ❌ **No pure black or pure white shadows.** Use the warm-tinted RGB (`rgba(58, 26, 13, x)`).
- ❌ **No hard-coded hex values** in components — use CSS vars (`var(--terracotta-500)`) or Tailwind utilities (`bg-terracotta-500`).
- ❌ **No emojis** in copy or UI unless the user explicitly requests.
- ❌ **No translating the design's BEM CSS to Tailwind utility soup.** The CSS files are the source of truth.
- ❌ **No new product card markup** in section files — extend `ProductCard.astro` instead.
- ❌ **No `border-radius: 12px+`** on big surfaces — radii are restrained (4px default, 8px on cards, pill on chips/badges only).
- ❌ **No bouncy easing curves.** Use `cubic-bezier(0.22, 1, 0.36, 1)`.
- ❌ **No black eyebrows.** Eyebrows are terracotta-500 (or saffron-300 on dark sections).
