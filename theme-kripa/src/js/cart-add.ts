import { addToCart } from "@kartmint/storefront-kit";

// --- Quick-add buttons on product cards ---
// Must use capture phase so we intercept BEFORE Astro's ClientRouter
// processes the click on the parent <a> and triggers navigation.
document.addEventListener(
  "click",
  (e) => {
    const qaBtn = (e.target as HTMLElement).closest<HTMLButtonElement>(".js-quick-add");
    if (!qaBtn) return;

    // Stop the <a> from navigating — must happen in capture phase
    e.preventDefault();
    e.stopPropagation();

    const raw = qaBtn.dataset.quickAdd;
    if (!raw) return;

    let data: {
      productId: number;
      name: string;
      altName: string | null;
      slug: string;
      image: string | null;
      baseUnit: string;
      variants: { id: number; name: string; price: number; mrp: number | null }[];
    };
    try {
      data = JSON.parse(raw);
    } catch {
      return;
    }

    const oosSet = (window as any).__oosVariants__ as Set<number> | undefined;

    // All variants OOS — do nothing (card already shows "Sold Out")
    if (oosSet && data.variants.length > 0 && data.variants.every((v) => oosSet.has(v.id))) return;

    // Single variant — add directly, no modal
    if (data.variants.length === 1) {
      const v = data.variants[0];
      if (oosSet?.has(v.id)) return;

      addToCart({
        productId: data.productId,
        variantId: v.id,
        name: data.name,
        variantName: v.name,
        slug: data.slug,
        price: v.price,
        quantity: 1,
        image: data.image || "",
        baseUnit: data.baseUnit,
      });

      document.dispatchEvent(new CustomEvent("cart-updated"));
      window.dispatchEvent(new CustomEvent("open-cart-drawer"));

      // Show green tick feedback
      qaBtn.classList.add("!bg-[#4A7A5C]");
      const origSvg = qaBtn.innerHTML;
      qaBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
      setTimeout(() => {
        qaBtn.classList.remove("!bg-[#4A7A5C]");
        qaBtn.innerHTML = origSvg;
      }, 1000);
      return;
    }

    // Multi-variant — open the QuickAddModal
    window.dispatchEvent(new CustomEvent("open-quick-add", { detail: data }));
  },
  true, // ← capture phase
);

// --- Existing add-to-cart buttons (PDP, etc.) ---
document.addEventListener("click", (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("button.add-to-cart-btn");
  if (!btn || btn.disabled) return;

  const d = btn.dataset;
  addToCart({
    productId: Number(d.productId),
    variantId: Number(d.variantId),
    name: d.name || "",
    variantName: d.variantName || "",
    slug: d.slug || "",
    price: Number(d.price),
    quantity: 1,
    image: d.image || "",
    baseUnit: d.baseUnit || "",
  });

  document.dispatchEvent(new CustomEvent("cart-updated"));
  window.dispatchEvent(new CustomEvent("open-cart-drawer"));

  const original = btn.textContent;
  btn.textContent = "Added!";
  setTimeout(() => {
    btn.textContent = original;
  }, 1500);
});
