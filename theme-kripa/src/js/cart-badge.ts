import { getCartCount } from "@kartmint/storefront-kit";

function updateBadge() {
  const el = document.getElementById("cart-count");
  if (!el) return;
  const count = getCartCount();
  el.textContent = count > 0 ? String(count) : "";
}

// Re-update when cart changes (once, persists across navigations)
document.addEventListener("cart-updated", updateBadge);

// astro:page-load fires on initial load AND after every client-side navigation
document.addEventListener("astro:page-load", () => {
  updateBadge();

  // Mobile nav toggle (full-screen overlay)
  const toggle = document.getElementById("nav-toggle");
  const menu = document.getElementById("nav-menu");
  const closeBtn = document.getElementById("mobile-menu-close");
  const iconOpen = document.getElementById("nav-icon-open");
  const iconClose = document.getElementById("nav-icon-close");

  function openMobileMenu() {
    menu?.classList.add("is-open");
    document.body.style.overflow = "hidden";
    iconOpen?.classList.add("hidden");
    iconClose?.classList.remove("hidden");
  }
  function closeMobileMenu() {
    menu?.classList.remove("is-open");
    document.body.style.overflow = "";
    iconOpen?.classList.remove("hidden");
    iconClose?.classList.add("hidden");
  }

  toggle?.addEventListener("click", () => {
    menu?.classList.contains("is-open") ? closeMobileMenu() : openMobileMenu();
  });
  closeBtn?.addEventListener("click", closeMobileMenu);

  // Close on backdrop click
  document.getElementById("mobile-menu-backdrop")?.addEventListener("click", closeMobileMenu);

  // Close menu on nav link click
  menu?.querySelectorAll("a[href]").forEach((link) => {
    link.addEventListener("click", closeMobileMenu);
  });

  // Mobile accordion toggles (chevron button only — title is a navigable link)
  document.querySelectorAll(".mobile-accordion-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const accordion = btn.closest(".mobile-accordion");
      if (!accordion) return;
      accordion.classList.toggle("is-open");
    });
  });

  // Cart drawer open triggers
  const cartBtn = document.getElementById("cart-drawer-btn");
  if (cartBtn) {
    cartBtn.addEventListener("click", () => {
      window.dispatchEvent(new CustomEvent("open-cart-drawer"));
    });
  }
  document.querySelectorAll(".cart-drawer-trigger").forEach((el) => {
    el.addEventListener("click", () => {
      closeMobileMenu();
      window.dispatchEvent(new CustomEvent("open-cart-drawer"));
    });
  });

  // Scroll-aware header: hide marquee on scroll
  const marquee = document.getElementById("marquee-bar");
  const navBar = document.getElementById("nav-bar");
  if (marquee && navBar) {
    const onScroll = () => {
      const y = window.scrollY;
      const scrolled = y > 30;
      marquee.style.maxHeight = scrolled ? "0" : "3rem";
      if (scrolled) {
        navBar.classList.add("backdrop-blur-md", "shadow-[0_4px_30px_rgba(0,0,0,.3)]");
        navBar.style.backgroundColor = "rgba(61, 31, 58, 0.95)";
      } else {
        navBar.classList.remove("backdrop-blur-md", "shadow-[0_4px_30px_rgba(0,0,0,.3)]");
        navBar.style.backgroundColor = "";
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    // Defer initial check so scroll position has settled after View Transition
    requestAnimationFrame(onScroll);
  }
});
