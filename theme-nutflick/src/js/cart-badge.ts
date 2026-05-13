import { getCartCount } from "@kartmint/storefront-kit";

function updateBadge(): void {
  document.querySelectorAll<HTMLElement>(".js-cart-badge").forEach((el) => {
    const count = getCartCount();
    if (count > 0) {
      el.textContent = String(count);
      el.dataset.count = String(count);
      el.hidden = false;
    } else {
      el.textContent = "";
      el.dataset.count = "0";
      el.hidden = true;
    }
  });
}

document.addEventListener("cart-updated", updateBadge);

document.addEventListener("astro:page-load", () => {
  updateBadge();

  document.querySelectorAll<HTMLElement>("[data-cart-trigger]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      window.dispatchEvent(new CustomEvent("open-cart-drawer"));
    });
  });
});
