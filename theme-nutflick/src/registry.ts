import type { SectionRegistryEntry } from "@kartmint/theme-contracts";

export const sectionRegistry: SectionRegistryEntry[] = [
  // ───────── HERO (Field Almanac) ─────────
  {
    type: "hero_almanac",
    label: "Hero — Field Almanac",
    description: "Editorial split-stage hero with rotating product showcase, masthead metadata, kinetic title, and metrics row",
    icon: "rectangle-stack",
    needsResolvedData: true,
    dataRequirement: { kind: "hero_products" },
    fields: [
      { key: "masthead", label: "Masthead Title", type: "text", defaultValue: "The Field Almanac", placeholder: "The Field Almanac", group: "Masthead", width: "half" },
      { key: "volume", label: "Volume / Issue Line", type: "text", defaultValue: "Vol. VII · MMXXV", placeholder: "Vol. VII · MMXXV", group: "Masthead", width: "half" },
      { key: "location", label: "Location / Weather", type: "text", placeholder: "Amritsar · 27°C", group: "Masthead" },
      { key: "titleHtml", label: "Title (HTML allowed)", type: "textarea", group: "Hero Copy", helpText: "Use <em> for italic accents and <br /> for line breaks. Wrap a word in <span class=\"underline-word\">…</span> to highlight with saffron." },
      { key: "leadHtml", label: "Lead Paragraph (HTML allowed)", type: "textarea", group: "Hero Copy" },
      { key: "ctaText", label: "CTA Button Text", type: "text", defaultValue: "Shop the harvest", group: "Hero Copy", width: "half" },
      { key: "ctaLink", label: "CTA Link", type: "url", defaultValue: "/products", group: "Hero Copy", width: "half" },
      { key: "stampTop", label: "Stamp — Top Line", type: "text", defaultValue: "— harvest —", group: "Saffron Stamp", width: "half" },
      { key: "stampBig", label: "Stamp — Big Line", type: "text", defaultValue: "N°07", group: "Saffron Stamp", width: "half" },
      { key: "stampBot", label: "Stamp — Bottom Line", type: "text", defaultValue: "— oct '25 —", group: "Saffron Stamp" },
      {
        key: "metrics",
        label: "Metrics Row",
        type: "repeater",
        group: "Metrics",
        helpText: "Three small stats below the hero copy. Use <em>…</em> on the digit you want in italic terracotta.",
        subFields: [
          { key: "numHtml", label: "Number (HTML)", type: "text", required: true, placeholder: "<em>42</em>", width: "half" },
          { key: "label", label: "Label", type: "text", required: true, placeholder: "Family farms", width: "half" },
        ],
      },
      {
        key: "slides",
        label: "Slides (rotating product stage)",
        type: "repeater",
        group: "Slides",
        subFields: [
          { key: "product", label: "Product", type: "product_picker", required: true, helpText: "Image, price and link auto-resolved" },
          { key: "imageOverride", label: "Image Override", type: "image", helpText: "Leave blank to use product's primary image" },
          { key: "categoryLabel", label: "Category Label Override", type: "text", placeholder: "Kashmir · Almonds", helpText: "Defaults to product's category name" },
          { key: "weightLabel", label: "Weight Label", type: "text", placeholder: "/ 500G", width: "half" },
          { key: "bgTheme", label: "Stage Background", type: "select", defaultValue: "cream", width: "half", options: [
            { value: "cream",  label: "Cream → Terracotta" },
            { value: "sand",   label: "Cream → Saffron" },
            { value: "forest", label: "Forest" },
            { value: "terra",  label: "Terracotta" },
          ] },
        ],
      },
      { key: "autoplayInterval", label: "Autoplay Interval (ms)", type: "number", defaultValue: 4500, min: 1500, max: 20000 },
    ],
  },

  // ───────── MARQUEE STRIP ─────────
  {
    type: "marquee_strip",
    label: "Marquee Strip",
    description: "Scrolling editorial marquee — use for announcements, featured varieties, press mentions, locations, etc.",
    icon: "arrows-right-left",
    fields: [
      { key: "labelText", label: "Label Text", type: "text", placeholder: "Now Showing", helpText: "Optional badge on the left. Leave blank to hide.", width: "half" },
      { key: "showPulse", label: "Show Pulsing Dot", type: "boolean", defaultValue: true, width: "half" },
      { key: "labelTheme", label: "Label Color", type: "select", defaultValue: "terracotta", width: "half", options: [
        { value: "terracotta", label: "Terracotta" },
        { value: "forest", label: "Forest" },
        { value: "saffron", label: "Saffron" },
        { value: "ink", label: "Ink (dark)" },
      ] },
      { key: "theme", label: "Strip Background", type: "select", defaultValue: "ink", width: "half", options: [
        { value: "ink", label: "Ink (dark)" },
        { value: "cream", label: "Cream" },
        { value: "forest", label: "Forest" },
      ] },
      { key: "speed", label: "Scroll Speed", type: "select", defaultValue: "normal", options: [
        { value: "slow", label: "Slow" },
        { value: "normal", label: "Normal" },
        { value: "fast", label: "Fast" },
      ] },
      {
        key: "items",
        label: "Items",
        type: "repeater",
        helpText: "Each item is a scrolling chunk. Add as many as you like — they loop seamlessly.",
        subFields: [
          { key: "prefix", label: "Prefix (mono accent)", type: "text", width: "half", placeholder: "07:42 / KASHMIR" },
          { key: "text", label: "Text (display italic)", type: "text", required: true, width: "half", placeholder: "Mamra almonds sealed in Pampore" },
          { key: "linkUrl", label: "Link URL (optional)", type: "url" },
        ],
      },
    ],
  },

  // ───────── HARVEST GRID ─────────
  {
    type: "harvest_grid",
    label: "Harvest Grid",
    description: "Editorial 4-column product grid with colored media backgrounds, optional tag badges, and hover-reveal add buttons",
    icon: "squares-2x2",
    needsResolvedData: true,
    dataRequirement: { kind: "products" },
    fields: [
      { key: "eyebrow", label: "Eyebrow Label", type: "text", defaultValue: "Section 01 / Just Harvested", width: "half" },
      { key: "eyebrowMeta", label: "Eyebrow Meta (right side)", type: "text", placeholder: "UPDATED OCT 28, 2025", width: "half" },
      { key: "titleHtml", label: "Title (HTML allowed)", type: "textarea", placeholder: "This week's<br /><em>arrivals.</em>" },
      { key: "lead", label: "Lead Paragraph", type: "textarea" },
      {
        key: "source",
        label: "Product Source",
        type: "product_source",
        flatten: (val: unknown) => val as Record<string, unknown>,
        unflatten: (config: Record<string, unknown>) => ({
          source: config.source ?? "featured",
          ...(config.categorySlug != null ? { categorySlug: config.categorySlug } : {}),
          ...(config.productIds != null ? { productIds: config.productIds } : {}),
        }),
      },
      { key: "limit", label: "Max Products", type: "number", defaultValue: 8, min: 4, max: 24 },
      {
        key: "cardOverrides",
        label: "Per-Product Card Overrides",
        type: "repeater",
        helpText: "Pin a tag, tag color, or media background to specific products. Products without an override get the default cream background and no tag.",
        subFields: [
          { key: "productId", label: "Product", type: "number", required: true, helpText: "Product ID this override applies to" },
          { key: "tag", label: "Tag Text", type: "text", width: "half", placeholder: "New harvest" },
          { key: "tagColor", label: "Tag Color", type: "select", defaultValue: "ink", width: "half", options: [
            { value: "ink", label: "Ink (dark)" },
            { value: "saffron", label: "Saffron" },
            { value: "berry", label: "Berry" },
            { value: "forest", label: "Forest" },
            { value: "terracotta", label: "Terracotta" },
          ] },
          { key: "bgVariant", label: "Media Background", type: "select", defaultValue: "cream", width: "half", options: [
            { value: "cream", label: "Cream" },
            { value: "forest", label: "Forest" },
            { value: "terra", label: "Terracotta" },
            { value: "saffron", label: "Saffron" },
          ] },
        ],
      },
    ],
  },

  // ───────── VIDEO REELS ─────────
  {
    type: "video_reels",
    label: "Video Reels",
    description: "Editorial five-up reel filmstrip on dark; tap any to open a TikTok-style modal with add-to-basket.",
    icon: "play-circle",
    needsResolvedData: true,
    dataRequirement: { kind: "product_videos" },
    fields: [
      { key: "eyebrow", label: "Eyebrow Label", type: "text", defaultValue: "Section 02 / Reels" },
      { key: "titleHtml", label: "Title (HTML allowed)", type: "textarea", placeholder: "Watch, then<br /><em>add to cart.</em>" },
      { key: "sub", label: "Subtitle", type: "textarea" },
      {
        key: "source",
        label: "Video Source",
        type: "select",
        defaultValue: "all",
        options: [
          { value: "all", label: "All Videos (latest)" },
          { value: "featured", label: "Featured Products Only" },
        ],
      },
      { key: "limit", label: "Max Videos", type: "number", defaultValue: 5, min: 3, max: 10 },
    ],
  },

  // ───────── RECIPE COLLECTION (Field Notes Index) ─────────
  {
    type: "recipe_collection",
    label: "Recipe Collection — Field Notes",
    description: "Almanac-style index of recipe-tagged blog posts. Featured 'this week' entry on the left with a stamp; numbered ledger of past entries on the right.",
    icon: "document-text",
    needsResolvedData: true,
    dataRequirement: { kind: "blog_posts" },
    fields: [
      { key: "eyebrow", label: "Eyebrow Label", type: "text", defaultValue: "Section 03 / Field Notes", width: "half" },
      { key: "eyebrowMeta", label: "Eyebrow Meta (right side)", type: "text", defaultValue: "VOL. III · KITCHEN ALMANAC", width: "half" },
      { key: "titleHtml", label: "Title (HTML allowed)", type: "textarea", defaultValue: "Quiet recipes for<br /><em>loud weeks.</em>", helpText: "Use <em>…</em> for italic terracotta accents." },
      { key: "lead", label: "Lead Paragraph", type: "textarea", defaultValue: "Field-tested across cold mornings, borrowed kitchens, last-minute guests." },
      { key: "tag", label: "Tag Filter", type: "text", defaultValue: "recipe", width: "half", helpText: "Only posts tagged with this slug appear in the collection. Leave blank to include any published post." },
      { key: "limit", label: "Posts to Show", type: "number", defaultValue: 9, min: 2, max: 16, width: "half", helpText: "First post becomes the featured 'this week' entry; the rest fill the ledger. Aim for enough that the right column reaches the bottom of the featured panel." },
      { key: "featuredBgTheme", label: "Featured Panel Background", type: "select", defaultValue: "forest", width: "half", options: [
        { value: "forest", label: "Forest" },
        { value: "terra", label: "Terracotta" },
        { value: "cream", label: "Cream" },
        { value: "ink", label: "Ink (dark)" },
      ] },
      { key: "featuredStampText", label: "Featured Stamp Text", type: "text", defaultValue: "THIS / WEEK", width: "half", helpText: "Use ' / ' to break onto two lines on the saffron stamp." },
      { key: "featuredCtaText", label: "Featured Read Link Text", type: "text", defaultValue: "Read this entry →", width: "half" },
      { key: "ctaText", label: "All-Posts CTA Text", type: "text", defaultValue: "All preparations →", width: "half" },
      { key: "ctaLink", label: "All-Posts CTA Link", type: "url", defaultValue: "/blog?tag=recipe" },
    ],
  },

  // ───────── POSTCARDS / TESTIMONIALS ─────────
  {
    type: "postcards",
    label: "Postcards (Testimonials)",
    description: "Three slightly rotated postcards with stamps and handwritten signatures — for customer notes",
    icon: "envelope",
    fields: [
      { key: "eyebrow", label: "Eyebrow Label", type: "text", defaultValue: "Section 04 / The Letterbox" },
      { key: "titleHtml", label: "Title (HTML allowed)", type: "text", placeholder: "Notes from the <em>kitchen.</em>" },
      { key: "stampLabel", label: "Stamp Label", type: "text", defaultValue: "NUTFLICK", helpText: "Brand name shown on the stamp" },
      {
        key: "cards",
        label: "Postcards",
        type: "repeater",
        subFields: [
          { key: "quoteHtml", label: "Quote (HTML allowed)", type: "textarea", required: true, helpText: "Use <em>…</em> for italic terracotta accents" },
          { key: "sig", label: "Signature", type: "text", required: true, width: "half", placeholder: "Anjali R." },
          { key: "rating", label: "Stars (0–5)", type: "number", defaultValue: 5, min: 0, max: 5, width: "half" },
          { key: "meta", label: "Meta Line", type: "text", placeholder: "Bandra · Mumbai · 28 Oct" },
        ],
      },
    ],
  },

  // ───────── CATEGORIES (Index) ─────────
  {
    type: "categories",
    label: "Categories — Index",
    description: "Editorial table-of-contents: Roman-numeral category ledger on the left, paper-stacked feature panel on the right that swaps as you hover the index",
    icon: "list-bullet",
    needsResolvedData: true,
    dataRequirement: { kind: "categories" },
    fields: [
      { key: "eyebrow", label: "Eyebrow Label", type: "text", defaultValue: "Section 05 / Contents", width: "half" },
      { key: "eyebrowMeta", label: "Eyebrow Meta (right side)", type: "text", defaultValue: "VOL. VII · CONTENTS", width: "half" },
      { key: "titleHtml", label: "Title (HTML allowed)", type: "textarea", defaultValue: "An <em>index</em> of<br />every chapter.", helpText: "Use <em>…</em> for italic terracotta accents." },
      { key: "lead", label: "Lead Paragraph", type: "textarea", placeholder: "A short subtitle for the section." },
      { key: "limit", label: "Max Categories Shown", type: "number", defaultValue: 8, min: 3, max: 20, width: "half" },
      { key: "featuredCategorySlug", label: "Featured Category (slug)", type: "text", placeholder: "almonds", helpText: "Optional — the slug of the category that loads as the active feature panel. Defaults to the first category.", width: "half" },
      { key: "featureCtaPrefix", label: "Feature CTA Prefix", type: "text", defaultValue: "Open", helpText: "Word that appears before the italic category name in the feature link, e.g. \"Open\" → \"Open Almonds →\".", width: "half" },
    ],
  },

  // ───────── BUY-AGAIN DOCK ─────────
  {
    type: "buy_again",
    label: "Buy Again Dock",
    description: "Floating bottom-right dock that slides up a bottom-sheet modal of past-ordered products. Visible only to logged-in customers with order history.",
    icon: "arrow-path",
    fields: [],
  },

  // ───────── CONTACT HERO (Postbox Masthead) ─────────
  {
    type: "contact_hero",
    label: "Contact Hero — Postbox",
    description: "Editorial postbox masthead for the Contact page: eyebrow row, dateline, italic title, lead, optional Devanagari sub-note, and a saffron postage stamp.",
    icon: "envelope",
    fields: [
      { key: "eyebrow", label: "Eyebrow Label", type: "text", defaultValue: "Section 01 / Postbox", width: "half" },
      { key: "eyebrowMeta", label: "Eyebrow Meta (right side)", type: "text", defaultValue: "VOL. VII · CORRESPONDENCE", width: "half" },
      { key: "masthead", label: "Masthead — Left", type: "text", defaultValue: "Dispatch Desk", group: "Masthead", width: "half" },
      { key: "dateline", label: "Masthead — Center (Dateline)", type: "text", defaultValue: "MMXXV · OCT", group: "Masthead", width: "half", helpText: "Roman numerals automatically italicised in terracotta." },
      { key: "wireLine", label: "Masthead — Right", type: "text", defaultValue: "Pampore → Bandra", group: "Masthead", helpText: "Origin → destination, or just a city pair." },
      { key: "titleHtml", label: "Title (HTML allowed)", type: "textarea", defaultValue: "Write us a<br /><em>letter.</em>", group: "Hero Copy", helpText: "Wrap a word in <em>…</em> for italic terracotta accent." },
      { key: "lead", label: "Lead Paragraph", type: "textarea", group: "Hero Copy" },
      { key: "subnote", label: "Sub-note (italic)", type: "text", group: "Hero Copy", placeholder: "हमसे संपर्क करें", helpText: "Optional — Devanagari/italic accent line. HTML allowed." },
      { key: "stampTop", label: "Stamp — Top Line", type: "text", defaultValue: "— post —", group: "Saffron Stamp", width: "half" },
      { key: "stampBig", label: "Stamp — Big Line", type: "text", defaultValue: "RSVP", group: "Saffron Stamp", width: "half" },
      { key: "stampBot", label: "Stamp — Bottom Line", type: "text", defaultValue: "— by return —", group: "Saffron Stamp" },
    ],
  },

  // ───────── CONTACT DISPATCH (Address + Channels + Map + Promise) ─────────
  {
    type: "contact_dispatch",
    label: "Contact Dispatch Desk",
    description: "Two-panel address & channels grid (Roman-numeral ledger of phone, email, WhatsApp, hours), framed Google Maps embed, and an ink-stamped promise panel.",
    icon: "map-pin",
    fields: [
      { key: "eyebrow", label: "Eyebrow Label", type: "text", defaultValue: "Section 02 / Where to find us", width: "half" },
      { key: "eyebrowMeta", label: "Eyebrow Meta (right side)", type: "text", defaultValue: "DISPATCH · TELEGRAPH · POST", width: "half" },
      { key: "titleHtml", label: "Title (HTML allowed)", type: "textarea", defaultValue: "Letters land at the<br /><em>desk by noon.</em>", group: "Section Head" },
      { key: "lead", label: "Lead Paragraph", type: "textarea", group: "Section Head" },

      { key: "addressPanelTheme", label: "Address Panel Background", type: "select", defaultValue: "forest", group: "Address Panel", width: "half", options: [
        { value: "forest", label: "Forest" },
        { value: "terra",  label: "Terracotta" },
        { value: "cream",  label: "Cream" },
        { value: "ink",    label: "Ink (dark)" },
      ] },
      { key: "addressEyebrow", label: "Address Eyebrow", type: "text", defaultValue: "Our address", group: "Address Panel", width: "half" },
      { key: "addressLines", label: "Address (one line per row)", type: "textarea", group: "Address Panel", helpText: "First line renders italic display (use it for the brand/store name); rest are sans body." },
      { key: "addressFootnote", label: "Address Footnote", type: "text", group: "Address Panel", placeholder: "Walk-ins by appointment" },
      { key: "hoursEyebrow", label: "Hours Eyebrow", type: "text", defaultValue: "Open hours", group: "Open Hours", width: "half" },
      { key: "hoursClosing", label: "Hours Closing Note (italic)", type: "text", group: "Open Hours", width: "half", placeholder: "Closed on full-moon days." },
      {
        key: "hoursRows",
        label: "Hours Rows",
        type: "repeater",
        group: "Open Hours",
        helpText: "Each row renders mono-uppercase days on the left and italic display time on the right, joined by a hairline rule.",
        subFields: [
          { key: "days", label: "Days", type: "text", required: true, width: "half", placeholder: "Mon — Fri" },
          { key: "time", label: "Time", type: "text", required: true, width: "half", placeholder: "10 — 7" },
        ],
      },

      { key: "indexEyebrow", label: "Channels Eyebrow", type: "text", defaultValue: "Reach us by", group: "Channels" },
      {
        key: "items",
        label: "Channels",
        type: "repeater",
        group: "Channels",
        helpText: "Roman-numeralled list of contact channels. First line is mono label; second is italic display value.",
        subFields: [
          { key: "icon", label: "Icon", type: "select", defaultValue: "phone", width: "half", options: [
            { value: "phone",     label: "Phone" },
            { value: "whatsapp",  label: "WhatsApp" },
            { value: "email",     label: "Email" },
            { value: "instagram", label: "Instagram" },
            { value: "clock",     label: "Clock / Hours" },
            { value: "calendar",  label: "Calendar / Days" },
            { value: "pin",       label: "Pin / Address" },
          ] },
          { key: "label", label: "Label", type: "text", required: true, width: "half", placeholder: "Phone" },
          { key: "value", label: "Value", type: "text", required: true, placeholder: "+91 98700 12345" },
          { key: "linkUrl", label: "Link URL", type: "url", width: "half", helpText: "tel:, mailto:, https://wa.me/…" },
          { key: "linkType", label: "Link Type", type: "select", defaultValue: "none", width: "half", options: [
            { value: "none",     label: "No link" },
            { value: "same",     label: "Same tab" },
            { value: "external", label: "New tab" },
          ] },
        ],
      },
      { key: "whatsappNumber", label: "WhatsApp CTA — Number", type: "text", group: "WhatsApp CTA", width: "half", helpText: "10-digit Indian number (or include country code). Drives the primary button below the channel ledger." },
      { key: "whatsappText",   label: "WhatsApp CTA — Button Text", type: "text", defaultValue: "WhatsApp the desk", group: "WhatsApp CTA", width: "half" },
      { key: "whatsappNote",   label: "WhatsApp CTA — Note (italic)", type: "text", group: "WhatsApp CTA", placeholder: "Quickest way to reach us." },

      { key: "mapEyebrow", label: "Map Eyebrow", type: "text", defaultValue: "Find us", group: "Map", width: "half" },
      { key: "mapCaption", label: "Map Caption (italic terracotta)", type: "text", group: "Map", width: "half", placeholder: "or, just walk in." },
      { key: "mapEmbedUrl", label: "Google Maps Embed URL", type: "url", group: "Map", helpText: "Paste the src URL from a Google Maps share → embed iframe." },

      { key: "promiseTitleHtml", label: "Promise Title (HTML)", type: "textarea", group: "Promise", placeholder: "We answer every<br /><em>note we receive.</em>" },
      { key: "promiseBody", label: "Promise Body", type: "textarea", group: "Promise" },
      { key: "promiseClosing", label: "Promise Closing (italic terracotta)", type: "text", group: "Promise", placeholder: "with regards, the dispatch desk" },
      { key: "promiseStampTop", label: "Promise Stamp — Top", type: "text", defaultValue: "— promise —", group: "Promise", width: "half" },
      { key: "promiseStampBig", label: "Promise Stamp — Big", type: "text", defaultValue: "N°01", group: "Promise", width: "half" },
      { key: "promiseStampBot", label: "Promise Stamp — Bottom", type: "text", defaultValue: "— by hand —", group: "Promise" },
    ],
  },

  // ───────── ABOUT — DATELINE (editorial hero) ─────────
  {
    type: "about_dateline",
    label: "About Hero — Dateline",
    description: "Editorial about-page masthead: 3-up dateline, italic title, founder byline, and a bordered photo with sticky-note caption + saffron stamp.",
    icon: "newspaper",
    fields: [
      { key: "chapter", label: "Masthead — Left", type: "text", defaultValue: "Chapter 00 / About", group: "Masthead", width: "half" },
      { key: "volume", label: "Masthead — Center", type: "text", defaultValue: "Vol. VII · MMXXV", group: "Masthead", width: "half", helpText: "Roman numerals automatically italicised in terracotta." },
      { key: "dateline", label: "Masthead — Right", type: "text", defaultValue: "Filed from Amritsar", group: "Masthead" },

      { key: "titleHtml", label: "Title (HTML allowed)", type: "textarea", defaultValue: "Notes from a<br /><em>quiet pantry.</em>", group: "Hero Copy", helpText: "Wrap a word in <em>…</em> for italic terracotta accent." },
      { key: "leadHtml", label: "Lead Paragraph (HTML allowed)", type: "textarea", group: "Hero Copy" },
      { key: "bylineHtml", label: "Byline (HTML allowed)", type: "text", defaultValue: "Filed by <em>Anjali</em> &amp; <em>Karan</em> · Founders", group: "Hero Copy", helpText: "Mono-uppercase line; <em>…</em> swaps to display italic." },
      { key: "ctaText", label: "CTA Text", type: "text", group: "Hero Copy", width: "half", placeholder: "Read the chronicle" },
      { key: "ctaLink", label: "CTA Link", type: "url", group: "Hero Copy", width: "half", placeholder: "#chronicle" },

      { key: "imageKey", label: "Founder / Hero Image", type: "image", group: "Image Frame", helpText: "Optional. Falls back to a typographic initial card." },
      { key: "imageAlt", label: "Image Alt", type: "text", group: "Image Frame", width: "half" },
      { key: "fallbackInitial", label: "Fallback Initial", type: "text", defaultValue: "N", group: "Image Frame", width: "half", helpText: "Shown when no image is uploaded." },
      { key: "stagingTheme", label: "Frame Background", type: "select", defaultValue: "cream", group: "Image Frame", width: "half", options: [
        { value: "cream",  label: "Cream → Terracotta" },
        { value: "sand",   label: "Cream → Saffron" },
        { value: "forest", label: "Forest" },
        { value: "terra",  label: "Terracotta" },
      ] },

      { key: "captionCat", label: "Caption — Category Line", type: "text", defaultValue: "FOUNDERS · 2025", group: "Sticky-note Caption", width: "half" },
      { key: "captionMeta", label: "Caption — Meta Line", type: "text", defaultValue: "Pampore · Punjab", group: "Sticky-note Caption", width: "half" },
      { key: "captionNameHtml", label: "Caption — Name (HTML)", type: "text", defaultValue: "Anjali &amp; <em>Karan.</em>", group: "Sticky-note Caption" },

      { key: "stampTop", label: "Stamp — Top Line", type: "text", defaultValue: "— est. —", group: "Saffron Stamp", width: "half" },
      { key: "stampBig", label: "Stamp — Big Line", type: "text", defaultValue: "MMXXV", group: "Saffron Stamp", width: "half" },
      { key: "stampBot", label: "Stamp — Bottom Line", type: "text", defaultValue: "— amritsar —", group: "Saffron Stamp" },
    ],
  },

  // ───────── ABOUT — CHRONICLE (long-form story) ─────────
  {
    type: "about_chronicle",
    label: "About — Chronicle",
    description: "Narrow-column long-form entry with drop-cap, optional pull quote with mono attribution, and an italic sign-off rule.",
    icon: "book-open",
    fields: [
      { key: "entryLeft", label: "Entry — Left", type: "text", defaultValue: "Entry №01", group: "Entry Header", width: "half" },
      { key: "entryRight", label: "Entry — Right", type: "text", defaultValue: "The Origin", group: "Entry Header", width: "half" },
      { key: "titleHtml", label: "Title (HTML allowed)", type: "textarea", defaultValue: "How it <em>started.</em>", helpText: "Wrap a word in <em>…</em> for italic terracotta accent." },
      { key: "sub", label: "Sub-line (italic display)", type: "text", placeholder: "One sentence under the title." },
      {
        key: "paragraphs",
        label: "Body Paragraphs",
        type: "repeater",
        helpText: "First paragraph receives an italic display drop-cap. HTML allowed (<em>, <strong>, <a>).",
        subFields: [
          { key: "value", label: "Paragraph", type: "textarea", required: true },
        ],
      },
      { key: "quoteHtml", label: "Pull Quote (HTML allowed)", type: "textarea", group: "Pull Quote" },
      { key: "quoteAttr", label: "Quote Attribution", type: "text", group: "Pull Quote", placeholder: "Anjali, in the first kitchen" },
      { key: "closingHtml", label: "Closing Paragraph (HTML allowed)", type: "textarea" },
      { key: "signoff", label: "Sign-off (italic)", type: "text", placeholder: "to be continued —" },
    ],
  },

  // ───────── ABOUT — LEDGER (belief contrasts) ─────────
  {
    type: "about_ledger",
    label: "About — The Ledger",
    description: "Roman-numeralled ledger of belief contrasts: VALUED 'over' dismissed (struck-through), with optional 3-card 'Promise' footer.",
    icon: "scale",
    fields: [
      { key: "eyebrow", label: "Eyebrow Label", type: "text", defaultValue: "Section 02 / The Ledger", width: "half" },
      { key: "eyebrowMeta", label: "Eyebrow Meta (right side)", type: "text", defaultValue: "WHAT WE BELIEVE", width: "half" },
      { key: "titleHtml", label: "Title (HTML allowed)", type: "textarea", defaultValue: "We keep score<br />on the <em>quiet things.</em>" },
      { key: "lead", label: "Lead Paragraph", type: "textarea" },
      {
        key: "contrasts",
        label: "Contrast Rows",
        type: "repeater",
        helpText: "Each row: VALUED (HTML, italic accent allowed) → over → dismissed (auto strike-through).",
        subFields: [
          { key: "valued", label: "Valued (HTML)", type: "text", required: true, width: "half", placeholder: "<em>Slow</em> roasting" },
          { key: "dismissed", label: "Dismissed", type: "text", required: true, width: "half", placeholder: "Industrial speed" },
        ],
      },
      { key: "closingHtml", label: "Closing Line (HTML allowed)", type: "textarea", placeholder: "It's a slower way. <em>It's the only way we know.</em>" },
      { key: "promiseTitle", label: "Promise — Title", type: "text", group: "Quality Promise", placeholder: "The Promise of Quality" },
      { key: "promiseLead", label: "Promise — Lead", type: "textarea", group: "Quality Promise" },
      {
        key: "promises",
        label: "Promise Cards",
        type: "repeater",
        group: "Quality Promise",
        helpText: "Three short commitments (origin, packaging, freshness, etc.).",
        subFields: [
          { key: "num", label: "Number Tag", type: "text", width: "half", placeholder: "01" },
          { key: "title", label: "Title (HTML allowed)", type: "text", required: true, width: "half", placeholder: "Sourced <em>direct.</em>" },
          { key: "body", label: "Body", type: "textarea", required: true },
        ],
      },
    ],
  },

  // ───────── ABOUT — PILLARS (foundation cards) ─────────
  {
    type: "about_pillars",
    label: "About — Pillars",
    description: "Three editorial cards with giant italic numerals, hairline divider, and optional saffron page-corner fold.",
    icon: "squares-plus",
    fields: [
      { key: "eyebrow", label: "Eyebrow Label", type: "text", defaultValue: "Section 03 / The Foundation", width: "half" },
      { key: "eyebrowMeta", label: "Eyebrow Meta (right side)", type: "text", defaultValue: "THREE THINGS WE INSIST ON", width: "half" },
      { key: "titleHtml", label: "Title (HTML allowed)", type: "textarea", defaultValue: "Three pillars,<br />one <em>standing rule.</em>" },
      { key: "lead", label: "Lead Paragraph", type: "textarea" },
      {
        key: "pillars",
        label: "Pillar Cards",
        type: "repeater",
        helpText: "Three cards work best. Use <em>…</em> on the title for an italic terracotta accent.",
        subFields: [
          { key: "num", label: "Numeral", type: "text", width: "half", placeholder: "01" },
          { key: "fold", label: "Page-corner Fold", type: "select", defaultValue: "saffron", width: "half", options: [
            { value: "saffron", label: "Saffron" },
            { value: "terra",   label: "Terracotta" },
            { value: "forest",  label: "Forest" },
            { value: "berry",   label: "Berry" },
            { value: "none",    label: "None" },
          ] },
          { key: "title", label: "Title (HTML allowed)", type: "text", required: true, placeholder: "Sourced <em>direct.</em>" },
          { key: "sub", label: "Sub-line (mono)", type: "text", placeholder: "Pampore · Kashmir · Family farms" },
          { key: "body", label: "Body", type: "textarea", required: true },
        ],
      },
    ],
  },

  // ───────── ABOUT — FILED RECORDS (business info) ─────────
  {
    type: "about_almanac_info",
    label: "About — Filed Records",
    description: "Bordered ledger panel of business info (address, GST, phone, etc.) with rotated saffron stamp and optional verify link.",
    icon: "identification",
    fields: [
      { key: "eyebrow", label: "Eyebrow Label", type: "text", defaultValue: "Section 04 / Filed Records", width: "half" },
      { key: "eyebrowMeta", label: "Eyebrow Meta (right side)", type: "text", defaultValue: "OFFICIAL · ON FILE", width: "half" },
      { key: "titleHtml", label: "Title (HTML allowed)", type: "textarea", defaultValue: "For the <em>record.</em>" },
      { key: "lead", label: "Lead Paragraph", type: "textarea" },
      {
        key: "infoBlocks",
        label: "Records",
        type: "repeater",
        helpText: "Each row renders icon · mono heading · sans body lines.",
        subFields: [
          { key: "icon", label: "Icon", type: "select", defaultValue: "location", width: "half", options: [
            { value: "location", label: "Location / Pin" },
            { value: "document", label: "Document / GST" },
            { value: "phone",    label: "Phone" },
            { value: "mail",     label: "Mail" },
            { value: "clock",    label: "Hours" },
            { value: "flag",     label: "Flag / Origin" },
          ] },
          { key: "heading", label: "Heading", type: "text", required: true, width: "half", placeholder: "Registered Office" },
          {
            key: "lines",
            label: "Lines",
            type: "repeater",
            helpText: "One row per line. HTML allowed (anchor links etc.).",
            subFields: [
              { key: "value", label: "Line", type: "text", required: true },
            ],
          },
        ],
      },
      { key: "verifyLinkText", label: "Verify Link Text", type: "text", defaultValue: "Verify GST details", group: "Verify Link", width: "half" },
      { key: "verifyLinkUrl", label: "Verify Link URL", type: "url", group: "Verify Link", width: "half" },
      { key: "stampTop", label: "Stamp — Top Line", type: "text", defaultValue: "— filed —", group: "Saffron Stamp", width: "half" },
      { key: "stampBig", label: "Stamp — Big Line", type: "text", defaultValue: "N°99", group: "Saffron Stamp", width: "half" },
      { key: "stampBot", label: "Stamp — Bottom Line", type: "text", defaultValue: "— on record —", group: "Saffron Stamp" },
    ],
  },

  // ───────── POLICY — ALMANAC (legal / policy pages) ─────────
  {
    type: "policy_almanac",
    label: "Policy Almanac",
    description: "Editorial broadsheet for legal & policy pages: dateline masthead, effective-date plaque, saffron stamp, and a hairline-ruled ledger of numbered articles.",
    icon: "document-text",
    fields: [
      { key: "chapter", label: "Masthead — Left", type: "text", defaultValue: "Chapter §01 / Policy", group: "Masthead", width: "half" },
      { key: "volume", label: "Masthead — Center", type: "text", defaultValue: "Vol. VII · MMXXV", group: "Masthead", width: "half", helpText: "Roman numerals automatically italicised in terracotta." },
      { key: "dateline", label: "Masthead — Right", type: "text", defaultValue: "Filed at the desk · Amritsar", group: "Masthead" },

      { key: "titleHtml", label: "Title (HTML allowed)", type: "textarea", defaultValue: "Filed for the <em>record.</em>", group: "Hero Copy", helpText: "Wrap a word in <em>…</em> for italic terracotta accent." },
      { key: "subnote", label: "Sub-note (italic)", type: "text", group: "Hero Copy", placeholder: "गोपनीयता नीति · privacy policy", helpText: "Optional small italic line under the title (Devanagari, dateline, etc.)." },
      { key: "leadHtml", label: "Lead Paragraph (HTML allowed)", type: "textarea", group: "Hero Copy", helpText: "One short paragraph that frames the page." },

      { key: "effectiveLabel", label: "Effective Plaque — Label", type: "text", defaultValue: "Effective", group: "Effective Date", width: "half" },
      { key: "effectiveDate", label: "Effective Plaque — Date", type: "text", group: "Effective Date", width: "half", placeholder: "14 April 2025" },

      { key: "stampTop", label: "Stamp — Top Line", type: "text", defaultValue: "— filed —", group: "Saffron Stamp", width: "half" },
      { key: "stampBig", label: "Stamp — Big Line", type: "text", defaultValue: "N°01", group: "Saffron Stamp", width: "half" },
      { key: "stampBot", label: "Stamp — Bottom Line", type: "text", defaultValue: "— on record —", group: "Saffron Stamp" },

      { key: "articlesEyebrow", label: "Articles Eyebrow", type: "text", defaultValue: "The Articles", group: "Articles", width: "half" },
      { key: "articlesEyebrowMeta", label: "Articles Eyebrow Meta", type: "text", defaultValue: "READ AT YOUR OWN PACE", group: "Articles", width: "half" },
      {
        key: "articles",
        label: "Articles",
        type: "repeater",
        group: "Articles",
        helpText: "Each article is a numbered ledger row. Use <p>, <ul><li>, <ol><li>, <strong>, <em>, <a>, <h3>/<h4>, <blockquote> in the body. <em> renders italic terracotta; list items get coloured dot bullets.",
        subFields: [
          { key: "num", label: "Numeral Override", type: "text", width: "half", placeholder: "I", helpText: "Defaults to Roman numeral by position." },
          { key: "heading", label: "Article Heading", type: "text", required: true, placeholder: "Information we collect" },
          { key: "body", label: "Body (HTML)", type: "textarea", required: true },
        ],
      },

      { key: "closingHtml", label: "Closing Line (HTML allowed)", type: "textarea", group: "Sign-off", placeholder: "All of the above is written by <em>humans</em>, for humans." },
      { key: "signoff", label: "Sign-off (italic)", type: "text", defaultValue: "— with regards, the desk —", group: "Sign-off" },
      { key: "contactLine", label: "Contact Line (HTML allowed, mono)", type: "text", group: "Sign-off", placeholder: "Questions? Write to <a href=\"mailto:desk@nutflick.in\">desk@nutflick.in</a>" },
    ],
  },
];
