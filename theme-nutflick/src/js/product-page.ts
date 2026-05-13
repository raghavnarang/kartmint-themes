import { addToCart } from "@kartmint/storefront-kit";

interface VariantData {
  id: number;
  name: string;
  price: number;
  mrp: number | null;
  sku: string | null;
}

function fmt(paise: number): string {
  return `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;
}

function init() {
  const root = document.querySelector<HTMLElement>("[data-pp-root]");
  if (!root) return;
  if (root.dataset.ppBound === "1") return;
  root.dataset.ppBound = "1";

  const variantsRaw = root.dataset.variants;
  const productId = Number(root.dataset.productId);
  const productName = root.dataset.productName || "";
  const productSlug = root.dataset.productSlug || "";
  const baseUnit = root.dataset.baseUnit || "";
  const imageKey = root.dataset.image || "";

  let variants: VariantData[] = [];
  try {
    variants = variantsRaw ? JSON.parse(variantsRaw) : [];
  } catch {
    variants = [];
  }
  if (variants.length === 0) return;

  let selectedIdx = 0;
  let qty = 1;

  const variantBtns = root.querySelectorAll<HTMLButtonElement>("[data-variant-idx]");
  const skuEl = root.querySelector<HTMLElement>("[data-sku]");
  const priceEl = root.querySelector<HTMLElement>("[data-price-amount]");
  const mrpEl = root.querySelector<HTMLElement>("[data-price-mrp]");
  const discEl = root.querySelector<HTMLElement>("[data-price-disc]");
  const perEl = root.querySelector<HTMLElement>("[data-price-per]");
  const qtyValueEl = root.querySelector<HTMLElement>("[data-qty-value]");
  const qtyMinusBtn = root.querySelector<HTMLButtonElement>("[data-qty-minus]");
  const qtyPlusBtn = root.querySelector<HTMLButtonElement>("[data-qty-plus]");
  const addBtn = root.querySelector<HTMLButtonElement>("[data-add-cart]");
  const buyBtn = root.querySelector<HTMLButtonElement>("[data-buy-now]");
  const stickyAmount = document.querySelector<HTMLElement>("[data-sticky-amount]");
  const stickyMrp = document.querySelector<HTMLElement>("[data-sticky-mrp]");
  const stickyPer = document.querySelector<HTMLElement>("[data-sticky-per]");
  const stickyBar = document.querySelector<HTMLElement>("[data-pp-sticky]");
  const stickyAddBtn = document.querySelector<HTMLButtonElement>("[data-sticky-add]");
  const stickyQtyMinus = document.querySelector<HTMLButtonElement>("[data-sticky-qty-minus]");
  const stickyQtyPlus = document.querySelector<HTMLButtonElement>("[data-sticky-qty-plus]");
  const stickyQtyValue = document.querySelector<HTMLElement>("[data-sticky-qty-value]");

  const wrapEm = (s: string): string => {
    const trimmed = s.trim();
    const parts = trimmed.split(/\s+/);
    if (parts.length <= 1) return `<em>${trimmed}</em>`;
    const last = parts.pop() as string;
    return `${parts.join(" ")} <em>${last}</em>`;
  };

  function render() {
    const v = variants[selectedIdx];
    if (!v) return;
    const disc = v.mrp && v.mrp > v.price ? Math.round(((v.mrp - v.price) / v.mrp) * 100) : 0;

    if (priceEl) priceEl.innerHTML = wrapEm(fmt(v.price));
    if (mrpEl) {
      if (v.mrp && v.mrp > v.price) {
        mrpEl.textContent = fmt(v.mrp);
        mrpEl.style.display = "";
      } else {
        mrpEl.style.display = "none";
      }
    }
    if (discEl) {
      if (disc > 0) {
        discEl.textContent = `${disc}% off`;
        discEl.style.display = "";
      } else {
        discEl.style.display = "none";
      }
    }
    if (perEl) perEl.textContent = `— per ${v.name || baseUnit || "unit"}`;
    if (skuEl) skuEl.textContent = v.sku ? `SKU ${v.sku}` : "";
    if (stickyAmount) stickyAmount.innerHTML = wrapEm(fmt(v.price));
    if (stickyMrp) {
      if (v.mrp && v.mrp > v.price) {
        stickyMrp.textContent = fmt(v.mrp);
        stickyMrp.style.display = "";
      } else {
        stickyMrp.style.display = "none";
      }
    }
    if (stickyPer) stickyPer.textContent = `per ${v.name || baseUnit || "unit"}`;
    if (qtyValueEl) qtyValueEl.textContent = String(qty);
    if (stickyQtyValue) stickyQtyValue.textContent = String(qty);
    if (qtyMinusBtn) qtyMinusBtn.disabled = qty <= 1;
    if (stickyQtyMinus) stickyQtyMinus.disabled = qty <= 1;

    variantBtns.forEach((btn) => {
      const idx = Number(btn.dataset.variantIdx);
      btn.classList.toggle("is-active", idx === selectedIdx);
    });
  }

  variantBtns.forEach((btn) => {
    if (btn.classList.contains("pp-variant--oos")) return;
    btn.addEventListener("click", () => {
      selectedIdx = Number(btn.dataset.variantIdx);
      render();
    });
  });

  qtyMinusBtn?.addEventListener("click", () => {
    if (qty > 1) { qty -= 1; render(); }
  });
  qtyPlusBtn?.addEventListener("click", () => {
    qty += 1; render();
  });
  stickyQtyMinus?.addEventListener("click", () => {
    if (qty > 1) { qty -= 1; render(); }
  });
  stickyQtyPlus?.addEventListener("click", () => {
    qty += 1; render();
  });

  function add(redirect: boolean) {
    const v = variants[selectedIdx];
    if (!v) return;
    addToCart({
      productId,
      variantId: v.id,
      name: productName,
      variantName: v.name,
      slug: productSlug,
      price: v.price,
      quantity: qty,
      image: imageKey,
      baseUnit,
    });
    document.dispatchEvent(new CustomEvent("cart-updated"));
    if (redirect) {
      window.location.href = "/checkout";
      return;
    }
    addBtn?.classList.add("is-added");
    const original = addBtn?.innerHTML;
    if (addBtn) {
      addBtn.innerHTML =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg><span>In your basket</span>';
    }
    setTimeout(() => {
      addBtn?.classList.remove("is-added");
      if (addBtn && original) addBtn.innerHTML = original;
      window.dispatchEvent(new CustomEvent("open-cart-drawer"));
    }, 900);
  }

  addBtn?.addEventListener("click", () => add(false));
  buyBtn?.addEventListener("click", () => add(true));
  stickyAddBtn?.addEventListener("click", () => {
    add(false);
    stickyAddBtn.classList.add("is-added");
    setTimeout(() => stickyAddBtn.classList.remove("is-added"), 900);
  });

  // Sticky bar — always visible on mobile (CSS gates display:flex via media query)
  if (stickyBar) {
    requestAnimationFrame(() => stickyBar.classList.add("is-visible"));
  }

  // Gallery: thumb → main media swap (image or video)
  const thumbs = root.querySelectorAll<HTMLButtonElement>("[data-thumb-key], [data-video-key]");
  const mainEls = root.querySelectorAll<HTMLElement>("[data-main-key]");
  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => {
      const key = thumb.dataset.thumbKey || thumb.dataset.videoKey;
      thumbs.forEach((t) => t.classList.toggle("is-active", t === thumb));
      mainEls.forEach((m) => {
        const isMatch = m.dataset.mainKey === key;
        m.classList.toggle("is-active", isMatch);
        if (m.tagName === "VIDEO") {
          const v = m as HTMLVideoElement;
          if (isMatch) {
            v.play().catch(() => {});
          } else {
            v.pause();
          }
        }
      });
    });
  });

  // FBT bundle add
  const fbtBtn = document.querySelector<HTMLButtonElement>("[data-fbt-add]");
  if (fbtBtn) {
    fbtBtn.addEventListener("click", () => {
      let items: Array<{
        productId: number;
        variantId: number;
        name: string;
        variantName: string;
        slug: string;
        price: number;
        image: string;
        baseUnit: string;
      }> = [];
      try {
        items = JSON.parse(fbtBtn.dataset.fbtItems || "[]");
      } catch {
        items = [];
      }
      if (items.length === 0) return;
      items.forEach((it) => {
        addToCart({ ...it, quantity: 1 });
      });
      document.dispatchEvent(new CustomEvent("cart-updated"));
      const label = fbtBtn.querySelector<HTMLElement>(".pp-fbt__sum-cta-label");
      const original = label?.textContent;
      if (label) label.textContent = "Added to basket";
      fbtBtn.classList.add("is-added");
      setTimeout(() => {
        fbtBtn.classList.remove("is-added");
        if (label && original) label.textContent = original;
        window.dispatchEvent(new CustomEvent("open-cart-drawer"));
      }, 900);
    });
  }

  // FAQ accordion
  document.querySelectorAll<HTMLButtonElement>("[data-faq-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".pp-faq__item");
      item?.classList.toggle("is-open");
    });
  });

  // Tabs
  const tabBtns = document.querySelectorAll<HTMLButtonElement>("[data-tab]");
  const tabPanels = document.querySelectorAll<HTMLElement>("[data-tab-panel]");
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.tab;
      tabBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      tabPanels.forEach((p) => p.classList.toggle("is-active", p.dataset.tabPanel === id));
    });
  });

  render();
}

document.addEventListener("astro:page-load", init);
if (document.readyState !== "loading") init();
