# Kartmint Themes

Two production themes for the [Kartmint](https://github.com/raghavnarang/kartmint) storefront engine.

| Theme | Store | Palette | Live |
|---|---|---|---|
| [`theme-kripa`](./theme-kripa) | Devotional goods | Plum / rose / saffron | — |
| [`theme-nutflick`](./theme-nutflick) | Snacks & dry fruits | — | — |

## What a Kartmint theme is

- A `@kartmint/theme-*` package consumed by the storefront app at build time.
- Pure data-in / HTML-out: storefront passes section configs from D1, the theme renders Astro components + Tailwind v4 styles.
- Each theme owns its own design system, CSS, and section registry — no shared design tokens across themes.

## Anatomy

```
theme-<name>/
├── src/
│   ├── index.ts        # exports component map
│   ├── registry.ts     # section types + admin-facing field definitions
│   ├── icons.ts
│   ├── types.ts
│   ├── components/     # section renderers (Hero, ProductGrid, etc.)
│   ├── layouts/        # page shells
│   └── styles/         # Tailwind v4 + theme CSS
└── package.json
```

## Section registry

Themes declare which section types they support and the config fields the admin panel should render. The admin reads the registry at build time and generates a config UI for each section automatically.

```ts
// theme-kripa/src/registry.ts (abridged)
export const sectionRegistry: SectionRegistry = {
  hero: {
    label: "Hero",
    fields: [
      { key: "heading", label: "Heading", type: "text", required: true },
      { key: "image", label: "Image", type: "image" },
      // ...
    ],
  },
  // ...
};
```

## Build

These are not standalone apps — they are workspace packages consumed by [kartmint/apps/store-base](https://github.com/raghavnarang/kartmint/tree/main/apps/store-base).

```bash
# inside a kartmint store fork
pnpm --filter @kartmint/theme-kripa build
```

## License

MIT.
