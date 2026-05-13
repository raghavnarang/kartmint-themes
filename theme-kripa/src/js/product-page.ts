/**
 * Product page client-side interactivity.
 * Handles: variant switching, gallery, quantity, tabs, buy now, FBT.
 * Add-to-cart clicks are handled by the existing cart-add.ts script.
 */

import { addToCart } from "@kartmint/storefront-kit";

interface VariantData {
  id: number;
  name: string;
  price: number;
  mrp: number | null;
  sku: string | null;
  hint: string | null;
}

function formatPrice(paise: number): string {
  return "\u20B9" + Math.round(paise / 100).toLocaleString("en-IN");
}

document.addEventListener("astro:page-load", () => {
  // ── Load variant data ──
  const variantEl = document.getElementById("product-variants-data");
  if (!variantEl) return; // Not a product page

  let variants: VariantData[];
  try {
    variants = JSON.parse(variantEl.textContent || "[]");
  } catch {
    return;
  }
  if (variants.length === 0) return;

  let selectedIndex = 0;
  let qty = 1;

  // ── DOM references ──
  const variantBtns = document.querySelectorAll<HTMLButtonElement>("[data-variant-index]");
  const priceDisplay = document.getElementById("price-display");
  const variantHint = document.getElementById("variant-hint");
  const variantSku = document.getElementById("variant-sku");
  const qtyDisplay = document.getElementById("qty-display");
  const cartBtnText = document.getElementById("cart-btn-text");
  const heroAddToCart = document.getElementById("hero-add-to-cart") as HTMLButtonElement | null;
  const buyNowBtn = document.getElementById("buy-now-btn") as HTMLButtonElement | null;
  const mobileStickyBar = document.getElementById("mobile-sticky-bar");
  const galleryDiscount = document.getElementById("gallery-discount");
  const fbtCurrent = document.getElementById("fbt-current");
  const fbtTotal = document.getElementById("fbt-total");
  const mainImageContainer = document.getElementById("main-image-container");

  // ── Helper: Update all price/variant displays ──
  function updateVariantDisplay() {
    const v = variants[selectedIndex];
    if (!v) return;

    const showMrp = v.mrp !== null && v.mrp > v.price;
    const discount = showMrp ? Math.round((1 - v.price / v.mrp!) * 100) : 0;

    // Update variant button states
    variantBtns.forEach((btn) => {
      const idx = Number(btn.dataset.variantIndex);
      if (idx === selectedIndex) {
        btn.className = btn.className
          .replace("bg-pearl", "bg-white")
          .replace("border-transparent", "border-plum")
          .replace("hover:border-orchid/20", "shadow-[0_2px_12px_rgba(92,45,94,0.12)]");
      } else {
        btn.className = btn.className
          .replace("bg-white", "bg-pearl")
          .replace("border-plum", "border-transparent")
          .replace("shadow-[0_2px_12px_rgba(92,45,94,0.12)]", "hover:border-orchid/20");
      }
    });

    // Update hero price display
    if (priceDisplay) {
      const priceEl = priceDisplay.querySelector("[data-price]");
      const mrpEl = priceDisplay.querySelector("[data-mrp]");
      const discountEl = priceDisplay.querySelector("[data-discount]");

      if (priceEl) priceEl.textContent = formatPrice(v.price);
      if (mrpEl) {
        mrpEl.textContent = showMrp ? formatPrice(v.mrp!) : "";
        (mrpEl as HTMLElement).style.display = showMrp ? "" : "none";
      }
      if (discountEl) {
        discountEl.textContent = showMrp ? `${discount}% OFF` : "";
        (discountEl as HTMLElement).style.display = showMrp ? "" : "none";
      }
    }

    // Update variant hint
    if (variantHint) {
      const hintText = variantHint.querySelector("[data-hint-text]");
      if (hintText) hintText.textContent = v.hint || "";
      variantHint.classList.toggle("invisible", !v.hint);
    }

    // Update SKU
    if (variantSku) {
      variantSku.textContent = `SKU: ${v.sku || "\u2014"}`;
    }

    // Update cart button text
    updateCartBtnText();

    // Update hero add-to-cart data attributes
    if (heroAddToCart) {
      heroAddToCart.dataset.variantId = String(v.id);
      heroAddToCart.dataset.variantName = v.name;
      heroAddToCart.dataset.price = String(v.price);
    }

    // Update gallery discount badge
    if (galleryDiscount) {
      if (showMrp) {
        const savings = v.mrp! - v.price;
        galleryDiscount.textContent = `Save ${formatPrice(savings)}`;
        galleryDiscount.style.display = "";
      } else {
        galleryDiscount.style.display = "none";
      }
    }

    // Update mobile sticky bar
    if (mobileStickyBar) {
      const mPrice = mobileStickyBar.querySelector("[data-mobile-price]");
      const mMrp = mobileStickyBar.querySelector("[data-mobile-mrp]");
      const mDiscount = mobileStickyBar.querySelector("[data-mobile-discount]");
      const mLabel = mobileStickyBar.querySelector("[data-mobile-variant]");
      const mBtn = mobileStickyBar.querySelector<HTMLButtonElement>(".add-to-cart-btn");

      if (mPrice) mPrice.textContent = formatPrice(v.price);
      if (mMrp) {
        mMrp.textContent = showMrp ? formatPrice(v.mrp!) : "";
        (mMrp as HTMLElement).style.display = showMrp ? "" : "none";
      }
      if (mDiscount) {
        mDiscount.textContent = showMrp ? `${discount}% off` : "";
        (mDiscount as HTMLElement).style.display = showMrp ? "" : "none";
      }
      if (mLabel) mLabel.textContent = v.name;
      if (mBtn) {
        mBtn.dataset.variantId = String(v.id);
        mBtn.dataset.variantName = v.name;
        mBtn.dataset.price = String(v.price);
      }
    }

    // Update FBT current product price
    if (fbtCurrent) {
      const fbtPrice = fbtCurrent.querySelector("[data-fbt-current-price]");
      if (fbtPrice) fbtPrice.textContent = formatPrice(v.price);
      fbtCurrent.dataset.price = String(v.price);
    }

    // Update FBT total
    updateFbtTotal();
  }

  // ── Quantity ──
  function updateCartBtnText() {
    const v = variants[selectedIndex];
    if (cartBtnText && v) {
      cartBtnText.textContent = `Add to Cart \u2014 ${formatPrice(v.price * qty)}`;
    }
  }

  document.querySelector(".js-qty-minus")?.addEventListener("click", () => {
    if (qty > 1) {
      qty--;
      if (qtyDisplay) qtyDisplay.textContent = String(qty);
      updateCartBtnText();
    }
  });

  document.querySelector(".js-qty-plus")?.addEventListener("click", () => {
    qty++;
    if (qtyDisplay) qtyDisplay.textContent = String(qty);
    updateCartBtnText();
  });

  // ── Variant switching ──
  variantBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.variantIndex);
      if (isNaN(idx) || idx === selectedIndex) return;
      selectedIndex = idx;
      qty = 1;
      if (qtyDisplay) qtyDisplay.textContent = "1";
      updateVariantDisplay();

      // Dispatch event for stock.ts to re-check OOS
      document.dispatchEvent(new CustomEvent("variant-changed", { detail: { variantId: variants[idx].id } }));
    });
  });

  // ── Image gallery ──
  const thumbs = document.querySelectorAll<HTMLButtonElement>(".product-thumbnails button:not(.js-video-thumb)");
  const videoThumbs = document.querySelectorAll<HTMLButtonElement>(".js-video-thumb");
  const r2Base = import.meta.env.PUBLIC_R2_URL || "";

  function deactivateAllThumbs() {
    thumbs.forEach((t) => {
      t.classList.remove("border-plum");
      t.classList.add("border-cloud");
    });
    videoThumbs.forEach((t) => {
      t.classList.remove("border-plum");
      t.classList.add("border-cloud");
    });
  }

  function activateThumb(el: HTMLElement) {
    el.classList.remove("border-cloud");
    el.classList.add("border-plum");
  }

  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => {
      const imageKey = thumb.dataset.imageKey;
      if (!imageKey || !mainImageContainer) return;

      // Stop video if playing
      const video = mainImageContainer.querySelector("video");
      if (video) {
        video.pause();
        video.remove();
      }

      // Update main image
      const mainImg = mainImageContainer.querySelector("img");
      if (mainImg) {
        mainImg.src = `${r2Base}/${imageKey}`;
        mainImg.style.display = "";
      }

      // Update thumb borders
      deactivateAllThumbs();
      activateThumb(thumb);
    });
  });

  videoThumbs.forEach((vThumb) => {
    vThumb.addEventListener("click", () => {
      const videoKey = vThumb.dataset.videoKey;
      if (!videoKey || !mainImageContainer) return;

      // Hide image
      const mainImg = mainImageContainer.querySelector("img");
      if (mainImg) mainImg.style.display = "none";

      // Remove existing video
      const existingVideo = mainImageContainer.querySelector("video");
      if (existingVideo) existingVideo.remove();

      // Create video element
      const video = document.createElement("video");
      video.src = `${r2Base}/${videoKey}`;
      video.autoplay = true;
      video.playsInline = true;
      video.controls = true;
      video.className = "w-full h-full object-cover";
      mainImageContainer.appendChild(video);

      // Update thumb borders
      deactivateAllThumbs();
      activateThumb(vThumb);
    });
  });

  // ── Buy Now ──
  if (buyNowBtn) {
    buyNowBtn.addEventListener("click", () => {
      const v = variants[selectedIndex];
      if (!v || !heroAddToCart) return;

      addToCart({
        productId: Number(heroAddToCart.dataset.productId),
        variantId: v.id,
        name: heroAddToCart.dataset.name || "",
        variantName: v.name,
        slug: heroAddToCart.dataset.slug || "",
        price: v.price,
        quantity: qty,
        image: heroAddToCart.dataset.image || "",
        baseUnit: heroAddToCart.dataset.baseUnit || "",
      });

      document.dispatchEvent(new CustomEvent("cart-updated"));
      window.location.href = "/checkout";
    });
  }

  // ── FBT: Add All to Cart ──
  function updateFbtTotal() {
    if (!fbtTotal) return;

    const v = variants[selectedIndex];
    if (!v) return;

    let totalPrice = v.price;
    let totalMrp = v.mrp || v.price;

    // Sum companion prices
    const companionCards = document.querySelectorAll<HTMLElement>("[data-fbt-companion]");
    companionCards.forEach((card) => {
      totalPrice += Number(card.dataset.price) || 0;
      totalMrp += Number(card.dataset.mrp) || Number(card.dataset.price) || 0;
    });

    const totalPriceEl = fbtTotal.querySelector("[data-fbt-total-price]");
    const totalMrpEl = fbtTotal.querySelector("[data-fbt-total-mrp]");
    const savingsEl = fbtTotal.querySelector("[data-fbt-savings]");

    if (totalPriceEl) totalPriceEl.textContent = formatPrice(totalPrice);
    if (totalMrpEl) totalMrpEl.textContent = formatPrice(totalMrp);
    if (savingsEl) {
      const savings = totalMrp - totalPrice;
      savingsEl.textContent = savings > 0 ? `Save ${formatPrice(savings)}` : "";
      (savingsEl as HTMLElement).style.display = savings > 0 ? "" : "none";
    }
  }

  document.querySelector(".js-fbt-add-all")?.addEventListener("click", () => {
    const v = variants[selectedIndex];
    if (!v || !heroAddToCart) return;

    const oosSet = (window as any).__oosVariants__ as Set<number> | undefined;

    // Add current product (skip if OOS)
    if (!oosSet?.has(v.id)) {
      addToCart({
        productId: Number(heroAddToCart.dataset.productId),
        variantId: v.id,
        name: heroAddToCart.dataset.name || "",
        variantName: v.name,
        slug: heroAddToCart.dataset.slug || "",
        price: v.price,
        quantity: 1,
        image: heroAddToCart.dataset.image || "",
        baseUnit: heroAddToCart.dataset.baseUnit || "",
      });
    }

    // Add companion products (skip OOS)
    const companionCards = document.querySelectorAll<HTMLElement>("[data-fbt-companion]");
    companionCards.forEach((card) => {
      const variantId = Number(card.dataset.variantId);
      if (oosSet?.has(variantId)) return;
      addToCart({
        productId: Number(card.dataset.productId),
        variantId,
        name: card.dataset.name || "",
        variantName: card.dataset.variantName || "",
        slug: card.dataset.slug || "",
        price: Number(card.dataset.price),
        quantity: 1,
        image: card.dataset.image || "",
        baseUnit: card.dataset.baseUnit || "",
      });
    });

    document.dispatchEvent(new CustomEvent("cart-updated"));
    window.dispatchEvent(new CustomEvent("open-cart-drawer"));

    // Visual feedback on the button
    const fbtBtn = document.querySelector<HTMLButtonElement>(".js-fbt-add-all");
    if (fbtBtn) {
      const orig = fbtBtn.textContent;
      fbtBtn.textContent = "Added to Cart!";
      fbtBtn.classList.add("!bg-[#4A7A5C]");
      setTimeout(() => {
        fbtBtn.textContent = orig;
        fbtBtn.classList.remove("!bg-[#4A7A5C]");
      }, 2000);
    }
  });

  // ── Override hero add-to-cart to support quantity ──
  // The existing cart-add.ts handles .add-to-cart-btn clicks with qty=1.
  // We intercept the hero button specifically to use the qty selector value.
  if (heroAddToCart) {
    heroAddToCart.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();

      const v = variants[selectedIndex];
      if (!v) return;

      addToCart({
        productId: Number(heroAddToCart.dataset.productId),
        variantId: v.id,
        name: heroAddToCart.dataset.name || "",
        variantName: v.name,
        slug: heroAddToCart.dataset.slug || "",
        price: v.price,
        quantity: qty,
        image: heroAddToCart.dataset.image || "",
        baseUnit: heroAddToCart.dataset.baseUnit || "",
      });

      document.dispatchEvent(new CustomEvent("cart-updated"));
      window.dispatchEvent(new CustomEvent("open-cart-drawer"));

      // Visual feedback
      const textEl = document.getElementById("cart-btn-text");
      if (textEl) {
        const orig = textEl.textContent;
        textEl.textContent = "Added!";
        heroAddToCart.classList.replace(
          "bg-[linear-gradient(135deg,#5C2D5E,#7A3B6A)]",
          "bg-[#4A7A5C]",
        );
        setTimeout(() => {
          textEl.textContent = orig;
          heroAddToCart.classList.replace(
            "bg-[#4A7A5C]",
            "bg-[linear-gradient(135deg,#5C2D5E,#7A3B6A)]",
          );
        }, 2000);
      }
    }, true); // capture phase to beat cart-add.ts
  }
});
