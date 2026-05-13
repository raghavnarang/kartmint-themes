import { initStockEnforcement } from "@kartmint/storefront-kit";

/**
 * After storefront-kit populates window.__oosVariants__, mark product cards
 * as sold-out when ALL their variants are OOS (works for single + multi).
 */
function enforceCardOos() {
  const oosSet = (window as any).__oosVariants__ as Set<number> | undefined;
  if (!oosSet || oosSet.size === 0) return;

  const buttons = document.querySelectorAll<HTMLButtonElement>(".js-quick-add");
  for (const btn of buttons) {
    const raw = btn.dataset.quickAdd;
    if (!raw) continue;

    let data: { variants: { id: number }[] };
    try {
      data = JSON.parse(raw);
    } catch {
      continue;
    }

    if (data.variants.length === 0) continue;
    const allOos = data.variants.every((v) => oosSet.has(v.id));
    if (!allOos) continue;

    // Mark the card link as OOS
    const card = btn.closest("a");
    if (card) card.dataset.oos = "true";

    // Disable the quick-add button
    btn.dataset.oos = "true";
    btn.setAttribute("disabled", "true");
  }
}

/** Mark OOS variants in the product page variant grid and disable CTAs. */
function enforceProductPageOos() {
  const oosSet = (window as any).__oosVariants__ as Set<number> | undefined;
  if (!oosSet || oosSet.size === 0) return;

  // Mark OOS variants in the variant grid
  const variantBtns = document.querySelectorAll<HTMLButtonElement>("[data-variant-index]");
  variantBtns.forEach((btn) => {
    const variantId = Number(btn.dataset.variantId);
    if (oosSet.has(variantId)) {
      btn.dataset.oos = "true";
      btn.classList.add("opacity-50", "pointer-events-none");
      // Add "Sold Out" label
      const soldOutLabel = btn.querySelector("[data-sold-out]");
      if (!soldOutLabel) {
        const label = document.createElement("span");
        label.dataset.soldOut = "true";
        label.className = "font-body text-[8px] font-bold text-red-500 block mt-0.5";
        label.textContent = "Sold Out";
        btn.appendChild(label);
      }
    }
  });

  // Check if currently selected variant is OOS
  checkCurrentVariantOos();
}

function checkCurrentVariantOos() {
  const oosSet = (window as any).__oosVariants__ as Set<number> | undefined;
  if (!oosSet) return;

  const heroBtn = document.getElementById("hero-add-to-cart") as HTMLButtonElement | null;
  const buyNowBtn = document.getElementById("buy-now-btn") as HTMLButtonElement | null;
  const stockBadge = document.getElementById("stock-badge");

  if (!heroBtn) return;

  const variantId = Number(heroBtn.dataset.variantId);
  const isOos = oosSet.has(variantId);

  heroBtn.disabled = isOos;
  if (buyNowBtn) buyNowBtn.disabled = isOos;

  if (stockBadge) {
    if (isOos) {
      stockBadge.textContent = "Out of Stock";
      stockBadge.className = stockBadge.className.replace("text-success bg-success/10", "text-red-500 bg-red-50");
    } else {
      stockBadge.textContent = "In Stock";
      stockBadge.className = stockBadge.className.replace("text-red-500 bg-red-50", "text-success bg-success/10");
    }
  }

  // Update mobile bar button too
  const mobileBtn = document.querySelector<HTMLButtonElement>("#mobile-sticky-bar .add-to-cart-btn");
  if (mobileBtn) mobileBtn.disabled = isOos;
}

document.addEventListener("astro:page-load", async () => {
  const cdnUrl = (window as any).__STOCK_CDN_URL__ || "";
  await initStockEnforcement(cdnUrl);
  enforceCardOos();
  enforceProductPageOos();
});

// Re-check OOS when variant changes
document.addEventListener("variant-changed", () => {
  checkCurrentVariantOos();
});
