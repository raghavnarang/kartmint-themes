# Theme Kripa — Design Guide

A devotional, premium-artisanal storefront theme for Kartmint. Originally built for a Vrindavan ittar/pooja-items brand (Vrindavan Mahak), since renamed and generalized as `theme-kripa`. Use this guide when producing new assets (illustrations, photography, hero cutouts, sprites, icons) so they stay coherent with the existing system.

---

## 1. Niche

**Devotional / spiritual Indian e-commerce** — attars (ittar), perfumes, pooja items, brass murtis, diya & akhand jyot, agarbatti & dhoop, prayer beads, havan samagri, gifting boxes. Audience expects authenticity, tradition, and warmth — not a generic D2C beauty look.

Categories the theme is currently designed around:
- Attars / Itra / Perfumes (signature roll-on bottles, sprays)
- Brass murtis (Krishna, Ganesh, Lakshmi, Hanuman) and pooja-thali sets
- Diya / akhand jyot / lamps
- Agarbatti, dhoop, havan kund
- Prayer beads (japa mala), tilak, chandan
- Gifting / combo sets

Bilingual content is first-class — every major heading pairs **English + Hindi (Devanagari)**.

---

## 2. Vibe

- **Sacred, warm, artisanal** — not minimal-modern, not bright-festive. Closer to a temple interior at golden hour than a mall window.
- **Editorial, not loud** — drop caps, pull-quotes, Roman-numeral pillars, "Seva over sales"-style contrast statements.
- **Tradition over trend** — serif headings, line-art motifs, brass and petal photography.
- **Mobile-first but premium** — sticky bars, drawers, modals, marquees — none of it feels gimmicky because the chrome is restrained.

Tone keywords: *seva, kripa, sacred, pure, hand-crafted, Vrindavan, tradition, blessing.*

---

## 3. Color Palette

Single source of truth: [src/css/styles.css](src/css/styles.css) (`@theme` block). Tailwind v4 — every token is available as a utility (e.g. `bg-deep-plum`, `text-saffron`, `border-cloud`).

### Primary — Plum
The brand spine. Backgrounds for dark sections, primary buttons, overlays.
| Token | Hex | Use |
|---|---|---|
| `deep-plum` | `#3D1F3A` | Darkest plum — hero gradient end, illustration backgrounds, modal overlays |
| `plum` | `#5C2D5E` | Default primary — buttons, CTAs, key headings |
| `mauve` | `#7A3B6A` | Mid-tone, gradient steps |
| `orchid` | `#9B4D82` | Accent dot, "BESTSELLER" tag, gradient highlights |
| `soft-orchid` | `#9D5F83` | Hover states, softer accents |

### Secondary — Petal / Rose
Light backgrounds, image-area gradients, soft chips. Always paired with plum text.
| Token | Hex | Use |
|---|---|---|
| `rose-blush` | `#F5D6E8` | ProductCard image gradient end |
| `pale-petal` | `#FADCE9` | Soft chips / pills |
| `petal-white` | `#FDE8F0` | ProductCard image gradient start |
| `blush-mist` | `#FFF0F5` | Section backgrounds |
| `snow-petal` | `#FFF7FA` | **Body background** (default page bg) |

### Accent — Saffron / Gold
Sparingly used — for sacred/festive accents, link underlines, "valued" callouts.
| Token | Hex | Use |
|---|---|---|
| `saffron` | `#D4772C` | Saffron tag, secondary CTA, festive icons |
| `deep-saffron` | `#B85A1A` | Saffron button shadow, hover |
| `gold` | `#C9973E` | Nav link underline, foil accents, "valued" gold text |
| `warm-coral` | `#C75B5B` | Soft warm accent (limited use) |
| `burgundy` | `#6B1D3A` | Deepest accent — quote borders, watermarks |

### Neutrals
Plum-tinted — never use pure grays.
| Token | Hex | Use |
|---|---|---|
| `ink` | `#1A0E18` | Near-black — body text on light bg |
| `charcoal` | `#2E1D2C` | Dark text on light surfaces |
| `mahak-slate` | `#5A4558` | **Default body text color** |
| `dusty` | `#7A6578` | Secondary text, MRP strikethrough |
| `mist` | `#C4B5C0` | Placeholder, disabled |
| `cloud` | `#E8DDE5` | Default border |
| `pearl` | `#F5F0F4` | Subtle surface, pearl-bg trust badges |

### Semantic
| Token | Hex | Use |
|---|---|---|
| `primary` | `#5C2D5E` | Same as `plum` — semantic alias |
| `success` | `#4A7A5C` | "NEW" tag, in-stock dot |
| `error` | `#B94A4A` | "SALE" tag, errors |
| `price` | `#3D1F3A` | Selling price (deep plum) |
| `mrp` | `#7A6578` | MRP strikethrough (dusty) |

### Tag color map (ProductCard)
| Tag | Class |
|---|---|
| `BESTSELLER` | `bg-orchid` |
| `NEW` | `bg-success` |
| `POPULAR` | `bg-saffron` |
| `SALE` | `bg-red-500` |
| `LIMITED` | `bg-amber-600` |
| _default_ | `bg-deep-plum/70` |

### Shadows (plum-tinted, never neutral gray)
```
shadow-xs  : 0 1px 2px  rgba(61,31,58,.06)
shadow-sm  : 0 2px 8px  rgba(61,31,58,.08)
shadow-md  : 0 4px 16px rgba(61,31,58,.10)
shadow-lg  : 0 8px 32px rgba(61,31,58,.12)
shadow-xl  : 0 16px 48px rgba(61,31,58,.16)
shadow-btn-primary : plum-tinted glow for primary buttons
shadow-btn-accent  : saffron-tinted glow for accent buttons
```

---

## 4. Typography

Loaded via Google Fonts in [BaseLayout.astro](src/layouts/BaseLayout.astro):
- Cormorant Garamond (500/600/700, italic 500)
- Noto Serif Devanagari (600/700)

| Token | Family | Use |
|---|---|---|
| `font-display` | Cormorant Garamond | Hero titles, large display |
| `font-heading` | Cormorant Garamond | All H1–H3, editorial headings |
| `font-body` | system-ui stack | All body, UI, buttons, prices |
| `font-hindi` | Noto Serif Devanagari | All Hindi/Devanagari text |

**Rules:**
- Headings are serif. Italic Cormorant is the "accent" treatment for a single word inside a heading (e.g. *Sacred* in "Sacred Moments").
- Body, UI, prices, badges → system sans. Never set body in serif.
- Hindi runs in Noto Serif Devanagari — match weight to surrounding English (English 600 → Hindi 700 reads balanced).
- Hindi typically appears **above** the English heading as an "overline" subtitle, OR paired inline (`हमारी कहानी · Our Story`).

---

## 5. Imagery Direction

There are three asset categories in [scripts/out/](../../scripts/out/), each with a distinct treatment.

### 5a. Category icons — `scripts/out/categories/`
- **Style:** flat line-art, single gold stroke (`#C9973E`-ish) on a solid `deep-plum` (`#3D1F3A`) background.
- **Format:** square 600×600, PNG.
- **Subjects:** symbolic — Ganesh, attar bottle with mandala, diya, japa mala, havan kund, agarbatti, gift box.
- **Composition:** centered, generous padding, small ✦ glyph in bottom-right corner.
- **Decoration:** subtle dots, flame sparks, lotus petals — never crowded.
- **Use:** category circles, scroller badges (`category_scroller` section).

> When generating new category assets: deep plum bg, gold line art, no fills, no shadows, centered, ≥80px padding, include the small ✦ corner glyph.

### 5b. Hero photography — `scripts/out/hero-source/`
- **Style:** rich product photography with dramatic mood lighting.
- **Subjects:** Kripa-branded attar bottles, brass murtis (Krishna, Ganesh, Lakshmi, Hanuman), akhand jyot, pooja thali sets.
- **Setting:** brass tray, marigold petals, rose petals, incense smoke, diya flame, kumkum, rice, woven runners.
- **Lighting:** warm golden hour, low-key, plum/burgundy ambient background, soft bloom on metal.
- **Palette in shot:** brass gold + plum/burgundy backdrop + saffron/marigold pops + cream cloth.
- **Format:** square 1024×1024 (or 600×600 thumb).
- **Use:** hero slider product images, signature collection card, brand intro.

> When generating new hero photography: same warm-low-key lighting, plum/burgundy background, brass props, marigold + rose petals on the surface, smoke wisp, tealight glow. Subject centered or rule-of-thirds.

### 5c. Hero cutouts — `scripts/out/hero-cutouts/`
- **Style:** transparent PNG cutouts of products/objects.
- **Use:** floats on top of hero gradient backgrounds in `product-left` / `product-right` layouts.
- **Spec:** transparent bg, soft drop shadow baked in (or added via CSS), tight crop.

---

## 6. Section System (Page Builder)

Full registry: [src/registry.ts](src/registry.ts). The theme declares which section types it supports and the admin UI reads this registry. Each section can be config-only or `needsResolvedData` (server fetches products/categories/videos).

### Homepage / marketing
| Type | Notes |
|---|---|
| `hero_slider` | Full-screen carousel; layouts: product-right / product-left / centered. 5 color themes (plum, teal, amber, burgundy, indigo). Bilingual slide titles. USP marquee strip below. |
| `product_slider` | Horizontal scroll row of cards |
| `product_showcase` | Full-width with atmospheric BG image and floating cards |
| `product_ribbon` | Split text + slider that fades in from the edge |
| `product_grid` | Standard grid |
| `buy_again` | Returning-customer rail |
| `collection_showcase` | Split card with dark gradient text panel + hero image + name chips |
| `feature_cards` | Bento image grid + use-case cards (e.g. "Where To Use") |
| `category_scroller` | Horizontal circular badges with gradient borders |
| `brand_intro` | Mascot sprite + offering chips + CTAs (sprite-left or sprite-right) |
| `video_reels` | 9:16 product video cards, autoplay preview, modal viewer |
| `trust_badges` | Row of icon + label compliance/trust items (light or dark) |

### About page
`about_hero`, `about_story` (drop-cap + pull-quote + temple watermark), `about_pillars` (Roman-numeral 3-column), `about_offerings` (3 illustrated cards), `about_beyond` (perfumery + gifting cards), `about_beliefs` (dark, "valued vs dismissed" contrasts), `about_business_info` (GST card + watermark).

### Other
`contact_hero`, `contact_info` (Maps embed + WhatsApp CTA + assurance), `policy_content` (rich-text legal blocks).

---

## 7. UI Patterns

### Buttons
- Primary: `bg-plum text-snow-petal` + `shadow-btn-primary` (plum glow). Hover deepens to `deep-plum`.
- Accent: `bg-saffron` + `shadow-btn-accent`. Use for festive / gifting CTAs only.
- Secondary: outline `border-plum text-plum`.
- All buttons use `font-body` (system sans), not serif.

### Cards (ProductCard reference: [src/components/ProductCard.astro](src/components/ProductCard.astro))
- White surface, `border-cloud`, `rounded-xl lg:rounded-2xl`.
- Image area uses **petal gradient** background: `linear-gradient(135deg, #FDE8F0, #F5D6E8)` — products always sit on a soft pink, never on white.
- Hover: `shadow-[0_4px_24px_rgba(61,31,58,0.1)]` (plum-tinted) + image `scale-105`.
- Tag badges: pill, white text, uppercase, `tracking-[1px]`, plum/orchid/saffron/red/amber by tag.
- Price in **deep plum**, MRP struck through in **dusty**.

### Out-of-stock treatment
Image goes `grayscale-60 opacity-70`, "Sold Out" pill overlays center-of-card, quick-add hidden, variant pills line-through.

### Nav
- Frosted/dark gradient on mobile menu (`linear-gradient(170deg, #3D1F3A, #2A1528, #1A0E18)`).
- Nav links: gold underline grows on hover (`.nav-link::after`).
- Footer link hover: `color: gold` + `padding-left: 4px`.

### Animations (defined in styles.css)
- `marquee` — 30s linear infinite (announcement bar, USP strip)
- `glowPulse` — soft 3–6s pulse on accents
- `shimmer` — gradient sweep on accent text
- `float` — gentle 6s rise/fall (mascot sprites)
- `heroSlideIn/Out`, `heroProgress` — hero slider transitions
- `qaSlideUp/Down/ScaleIn/Out` — quick-add modal (mobile = slide, desktop = scale)
- `cartSlideInRight/OutRight` — cart drawer (mobile = slide-up, desktop = slide-from-right)

### Mobile chrome
- Quick-add modal as bottom sheet
- Cart drawer as bottom sheet (mobile) / right drawer (desktop)
- Mobile menu = full-screen card on dark plum gradient
- Sticky add-to-cart bar on product page
- Mobile accordion (`.mobile-accordion`) with grid-row animation

---

## 8. Asset Spec Cheatsheet (for future generation)

| Asset | Size | BG | Style | Notes |
|---|---|---|---|---|
| Category icon | 600×600 PNG | Solid `#3D1F3A` | Single gold (`#C9973E`) line stroke, no fills | Centered, ✦ in bottom-right |
| Hero photo (full) | 1024×1024 JPG/PNG | Plum/burgundy ambient | Warm low-key, brass + marigold + petals | Subject centered or 1/3 |
| Hero cutout | 1024×1024 PNG | Transparent | Tight crop, soft baked shadow | Used floating on hero |
| Mascot sprite | 800×800+ PNG | Transparent | Illustrated character (Vrindarika-style) | `float` animation applied via CSS |
| Product image | 1600×1600 WebP (full) + 400×400 thumb | Petal gradient OR clean white | Generated by client-side compress pipeline | Card overlays petal gradient automatically |
| Section BG (showcase) | 1920×1080+ | Atmospheric (temple/marigold/brass) | Full-bleed; cards float on top | Keep contrast low so card shadows read |
| Trust badge custom icon | 64×64 PNG | Transparent | Single-color, simple | Optional override for built-in SVGs |

### Color usage rules (when generating)
- **Don't** introduce greens, blues, or pure grays. Stick to plum / petal / saffron / brass / cream / burgundy.
- **Don't** use pure black `#000` or pure white `#FFF` for type — use `ink` and `snow-petal`.
- Gold is for accents only — never large gold fills (it cheapens fast). Line art and small chips only.
- Plum is the dominant dark; burgundy is for deeper accents (quote borders, watermarks).

### Typography rules (when generating)
- Headings → Cormorant Garamond, often with one italic word for accent.
- Hindi → Noto Serif Devanagari, paired above or alongside English.
- Body / UI / prices → system sans.
- Avoid display fonts beyond these two.

---

## 9. File Map (where to look)

```
packages/theme-kripa/src/
├── css/styles.css          ← tokens, animations, base overrides
├── registry.ts             ← section registry (page builder)
├── icons.ts                ← shared SVG icon catalog
├── layouts/BaseLayout.astro
├── components/             ← Nav, Footer, ProductCard, ProductGallery, etc.
├── sections/               ← all page-builder sections (registry types map here)
├── islands/                ← React: CartDrawer, QuickAddModal, CheckoutForm, …
└── templates/              ← page templates: ProductPage, CategoryPage, CartPage, …

scripts/out/
├── categories/             ← gold-on-plum line art
├── hero-source/            ← warm photographic hero shots
├── hero-cutouts/           ← transparent PNG cutouts for hero slider
├── products/               ← product imagery
└── pages/                  ← static page content
```
