import { addToCart } from "@kartmint/storefront-kit";

interface QuickAddVariant {
  id: number;
  name: string;
  price: number;
  mrp: number | null;
}

interface QuickAddData {
  productId: number;
  name: string;
  altName: string | null;
  slug: string;
  image: string | null;
  baseUnit: string;
  category?: string;
  variants: QuickAddVariant[];
}

document.addEventListener(
  "click",
  (e) => {
    const qaBtn = (e.target as HTMLElement).closest<HTMLButtonElement>(".js-quick-add");
    if (!qaBtn) return;

    e.preventDefault();
    e.stopPropagation();

    const raw = qaBtn.dataset.quickAdd;
    if (!raw) return;

    let data: QuickAddData;
    try {
      data = JSON.parse(raw);
    } catch {
      return;
    }

    const oosSet = (window as unknown as { __oosVariants__?: Set<number> }).__oosVariants__;

    if (oosSet && data.variants.length > 0 && data.variants.every((v) => oosSet.has(v.id))) return;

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

      qaBtn.classList.add("is-added");
      const orig = qaBtn.innerHTML;
      qaBtn.innerHTML =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
      setTimeout(() => {
        qaBtn.classList.remove("is-added");
        qaBtn.innerHTML = orig;
      }, 1100);
      return;
    }

    window.dispatchEvent(new CustomEvent("open-quick-add", { detail: data }));
  },
  true,
);
