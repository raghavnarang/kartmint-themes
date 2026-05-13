import { useState, useEffect, useCallback } from "react";
import {
  getCart,
  removeFromCart,
  updateQuantity,
  getCartTotal,
  getCartCount,
  formatPrice,
} from "@kartmint/storefront-kit";
import type { Cart } from "@kartmint/storefront-kit";

interface Props {
  r2Url: string;
}

export default function CartDrawer({ r2Url }: Props) {
  const [cart, setCart] = useState<Cart>({ items: [], updatedAt: 0 });
  const [isOpen, setIsOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  /* ── Open event ── */
  useEffect(() => {
    const handler = () => {
      setCart(getCart());
      setIsOpen(true);
      setClosing(false);
      document.body.style.overflow = "hidden";
    };
    window.addEventListener("open-cart-drawer", handler);
    return () => window.removeEventListener("open-cart-drawer", handler);
  }, []);

  /* ── Sync cart from external changes ── */
  useEffect(() => {
    const handler = () => setCart(getCart());
    document.addEventListener("cart-updated", handler);
    return () => document.removeEventListener("cart-updated", handler);
  }, []);

  /* ── Close helpers ── */
  const close = useCallback(() => {
    setClosing(true);
    setTimeout(() => {
      setIsOpen(false);
      setClosing(false);
      document.body.style.overflow = "";
    }, 250);
  }, []);

  /* ── Escape key ── */
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, close]);

  /* ── Cart operations ── */
  const handleUpdateQuantity = useCallback(
    (productId: number, variantId: number, qty: number) => {
      const updated = updateQuantity(productId, variantId, qty);
      setCart(updated);
      document.dispatchEvent(new CustomEvent("cart-updated"));
    },
    [],
  );

  const handleRemove = useCallback(
    (productId: number, variantId: number) => {
      const updated = removeFromCart(productId, variantId);
      setCart(updated);
      document.dispatchEvent(new CustomEvent("cart-updated"));
    },
    [],
  );

  if (!isOpen) return null;

  const itemCount = getCartCount(cart);
  const total = getCartTotal(cart);
  const empty = cart.items.length === 0;

  return (
    <div className="fixed inset-0 z-[9998]">
      {/* Backdrop */}
      <div
        onClick={close}
        className={`absolute inset-0 ${closing ? "cart-overlay-out" : "cart-overlay-in"}`}
      />

      {/* Panel */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex flex-col bg-white absolute bottom-0 left-0 right-0 max-h-[85vh] rounded-t-[20px] lg:bottom-auto lg:left-auto lg:top-0 lg:right-0 lg:h-full lg:w-100 lg:max-h-none lg:rounded-none ${closing ? "cart-panel-out" : "cart-panel-in"}`}
        style={{ boxShadow: "0 8px 32px rgba(61,31,58,0.12)" }}
      >
        {/* Mobile drag handle */}
        <div className="w-10 h-1 rounded-sm bg-cloud mx-auto mt-3 mb-1 shrink-0 lg:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-cloud shrink-0">
          <h2
            className="text-[22px] font-semibold text-deep-plum"
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
          >
            Your Cart{itemCount > 0 && ` (${itemCount})`}
          </h2>
          <button
            onClick={close}
            className="w-8 h-8 rounded-lg bg-pearl flex items-center justify-center cursor-pointer shrink-0 border-none"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5A4558" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {empty ? (
          /* ── Empty state ── */
          <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
            <div className="w-16 h-16 rounded-full bg-pearl flex items-center justify-center mb-5">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#C4B5C0" strokeWidth="1.5" strokeLinecap="round">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 01-8 0" />
              </svg>
            </div>
            <h3
              className="text-lg font-semibold text-deep-plum mb-2"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              Your cart is empty
            </h3>
            <p className="font-sans text-[13px] text-slate mb-6">
              Looks like you haven't added anything yet.
            </p>
            <button
              onClick={close}
              className="font-sans text-[14px] font-semibold text-deep-plum px-7 py-3 rounded-[10px] border-[1.5px] border-cloud bg-transparent cursor-pointer transition-colors hover:bg-pearl"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            {/* ── Scrollable items ── */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <div className="space-y-4">
                {cart.items.map((item) => {
                  const thumbSrc = item.image
                    ? `${r2Url}/${item.image.replace(".webp", "-thumb.webp")}`
                    : "";
                  return (
                    <div
                      key={`${item.productId}::${item.variantId}`}
                      className="flex gap-3"
                    >
                      {/* Thumbnail */}
                      <a href={`/products/${item.slug}`} className="shrink-0" onClick={close}>
                        {thumbSrc ? (
                          <img
                            src={thumbSrc}
                            alt={item.name}
                            className="w-16 h-16 rounded-[14px] object-cover border-[1.5px] border-cloud"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-[14px] bg-[linear-gradient(135deg,#FDE8F0,#F5D6E8)] flex items-center justify-center">
                            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="#C4B5C0" strokeWidth="1.5">
                              <rect x="3" y="3" width="18" height="18" rx="2" />
                              <circle cx="8.5" cy="8.5" r="1.5" />
                              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                            </svg>
                          </div>
                        )}
                      </a>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <a
                          href={`/products/${item.slug}`}
                          onClick={close}
                          className="font-sans text-[14px] font-semibold text-deep-plum hover:text-plum transition-colors block truncate no-underline"
                        >
                          {item.name}
                        </a>
                        {(item.variantName || item.baseUnit) && (
                          <span className="font-sans text-[12px] text-slate block mt-0.5">
                            {item.variantName}
                            {item.variantName && item.baseUnit ? " · " : ""}
                            {item.baseUnit}
                          </span>
                        )}
                        <span className="font-sans text-[14px] font-bold text-deep-plum block mt-1">
                          {formatPrice(item.price)}
                        </span>

                        {/* Quantity + line total */}
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-0 border border-cloud rounded-lg overflow-hidden">
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateQuantity(item.productId, item.variantId, item.quantity - 1)
                              }
                              className="w-8 h-8 flex items-center justify-center cursor-pointer border-none bg-pearl text-deep-plum font-bold text-base hover:bg-cloud transition-colors"
                            >
                              -
                            </button>
                            <span className="w-8 h-8 flex items-center justify-center font-sans text-[13px] font-bold text-deep-plum bg-white">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateQuantity(item.productId, item.variantId, item.quantity + 1)
                              }
                              className="w-8 h-8 flex items-center justify-center cursor-pointer border-none bg-pearl text-deep-plum font-bold text-base hover:bg-cloud transition-colors"
                            >
                              +
                            </button>
                          </div>
                          <span className="font-sans text-[13px] font-semibold text-deep-plum">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>

                      {/* Remove */}
                      <button
                        type="button"
                        onClick={() => handleRemove(item.productId, item.variantId)}
                        className="self-start mt-0.5 shrink-0 text-mist hover:text-error transition-colors cursor-pointer bg-transparent border-none p-1"
                        aria-label={`Remove ${item.name}`}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                          <line x1="10" y1="11" x2="10" y2="17" />
                          <line x1="14" y1="11" x2="14" y2="17" />
                        </svg>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ── Footer ── */}
            <div className="border-t border-cloud px-6 py-5 shrink-0">
              <div className="flex items-center justify-between mb-4">
                <span className="font-sans text-[14px] text-slate">Subtotal</span>
                <span className="font-sans text-[20px] font-bold text-deep-plum">
                  {formatPrice(total)}
                </span>
              </div>
              <p className="font-sans text-[11px] text-dusty mb-4">
                Shipping and taxes calculated at checkout.
              </p>
              <a
                href="/checkout"
                onClick={close}
                className="block w-full py-3.5 rounded-[10px] border-none cursor-pointer text-white font-sans text-[14px] font-semibold tracking-[.3px] text-center no-underline"
                style={{
                  background: "linear-gradient(135deg, #5C2D5E, #7A3B6A)",
                  boxShadow: "0 4px 16px rgba(92,45,94,0.35)",
                }}
              >
                Proceed to Checkout
              </a>
              <button
                onClick={close}
                className="w-full mt-2.5 py-3 rounded-[10px] border-[1.5px] border-cloud bg-transparent cursor-pointer font-sans text-[14px] font-semibold text-deep-plum transition-colors hover:bg-pearl"
              >
                Continue Shopping
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
