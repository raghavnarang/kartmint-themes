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

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export default function CartDrawer({ r2Url }: Props) {
  const [cart, setCart] = useState<Cart>({ items: [], updatedAt: 0 });
  const [mounted, setMounted] = useState(false);
  const [entered, setEntered] = useState(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const handler = () => {
      setCart(getCart());
      setClosing(false);
      setEntered(false);
      setMounted(true);
      document.body.style.overflow = "hidden";
    };
    window.addEventListener("open-cart-drawer", handler);
    return () => window.removeEventListener("open-cart-drawer", handler);
  }, []);

  // After DOM commits with closed transform/opacity, flip to entered next frame.
  useEffect(() => {
    if (!mounted || entered || closing) return;
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setEntered(true));
    });
    return () => cancelAnimationFrame(id);
  }, [mounted, entered, closing]);

  useEffect(() => {
    const handler = () => setCart(getCart());
    document.addEventListener("cart-updated", handler);
    return () => document.removeEventListener("cart-updated", handler);
  }, []);

  const close = useCallback(() => {
    setClosing(true);
    setEntered(false);
    setTimeout(() => {
      setMounted(false);
      setClosing(false);
      document.body.style.overflow = "";
    }, 320);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [mounted, close]);

  const onQty = useCallback(
    (productId: number, variantId: number, qty: number) => {
      const updated = updateQuantity(productId, variantId, qty);
      setCart(updated);
      document.dispatchEvent(new CustomEvent("cart-updated"));
    },
    [],
  );

  const onRemove = useCallback(
    (productId: number, variantId: number) => {
      const updated = removeFromCart(productId, variantId);
      setCart(updated);
      document.dispatchEvent(new CustomEvent("cart-updated"));
    },
    [],
  );

  if (!mounted) return null;

  const itemCount = getCartCount(cart);
  const total = getCartTotal(cart);
  const empty = cart.items.length === 0;
  const stateClass = closing ? "is-closing" : entered ? "is-open" : "is-entering";

  return (
    <div
      className={`cart-drawer ${stateClass}`}
      role="dialog"
      aria-modal="true"
      aria-label="Your basket"
    >
      <button
        type="button"
        className="cart-drawer__scrim"
        aria-label="Close basket"
        onClick={close}
      />

      <aside className="cart-drawer__sheet" onClick={(e) => e.stopPropagation()}>
        <div className="cart-drawer__handle" aria-hidden="true" />

        <header className="cart-drawer__head">
          <div className="cart-drawer__head-text">
            <span className="t-eyebrow">
              — Your basket {empty ? "/ empty" : `/ ${pad2(itemCount)} ${itemCount === 1 ? "item" : "items"}`}
            </span>
            <h2 className="cart-drawer__title">
              {empty ? <>An empty <em>almanac.</em></> : <>In the <em>basket.</em></>}
            </h2>
          </div>
          <button
            type="button"
            className="cart-drawer__close"
            onClick={close}
            aria-label="Close basket"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </header>

        {empty ? (
          <div className="cart-drawer__empty">
            <div className="cart-drawer__empty-mark" aria-hidden="true">
              <span>—</span>
              <em>Nothing yet.</em>
              <span>—</span>
            </div>
            <p className="t-lead cart-drawer__empty-lead">
              Wander the harvest. Pick a jar of saffron, a tin of figs, a box of dates — they'll find their way here.
            </p>
            <button
              type="button"
              className="btn btn--outline"
              onClick={close}
            >
              Continue browsing
              <svg className="arrow" width="16" height="14" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <line x1="1" y1="7" x2="20" y2="7" />
                <polyline points="14 1 20 7 14 13" />
              </svg>
            </button>
          </div>
        ) : (
          <>
            <ol className="cart-drawer__list" aria-label="Basket items">
              {cart.items.map((item, idx) => {
                const thumbSrc = item.image
                  ? `${r2Url}/${item.image.replace(".webp", "-thumb.webp")}`
                  : "";
                return (
                  <li
                    className="cart-row"
                    key={`${item.productId}::${item.variantId}`}
                  >
                    <span className="cart-row__num" aria-hidden="true">{pad2(idx + 1)}</span>

                    <a
                      href={`/products/${item.slug}`}
                      className="cart-row__thumb"
                      onClick={close}
                      aria-label={item.name}
                    >
                      {thumbSrc ? (
                        <img src={thumbSrc} alt={item.name} loading="lazy" />
                      ) : (
                        <span className="cart-row__thumb-fallback" aria-hidden="true">·</span>
                      )}
                    </a>

                    <div className="cart-row__body">
                      <a
                        href={`/products/${item.slug}`}
                        className="cart-row__name"
                        onClick={close}
                        dangerouslySetInnerHTML={{ __html: item.name }}
                      />
                      {(item.variantName || item.baseUnit) && (
                        <span className="cart-row__meta">
                          {item.variantName}
                          {item.variantName && item.baseUnit ? <span className="cart-row__dot" aria-hidden="true" /> : null}
                          {item.baseUnit}
                        </span>
                      )}

                      <div className="cart-row__controls">
                        <div className="cart-qty" role="group" aria-label="Quantity">
                          <button
                            type="button"
                            onClick={() => onQty(item.productId, item.variantId, item.quantity - 1)}
                            aria-label="Decrease quantity"
                          >−</button>
                          <span className="cart-qty__value">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => onQty(item.productId, item.variantId, item.quantity + 1)}
                            aria-label="Increase quantity"
                          >+</button>
                        </div>
                        <span className="cart-row__line">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="cart-row__remove"
                      onClick={() => onRemove(item.productId, item.variantId)}
                      aria-label={`Remove ${item.name}`}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M18 6 6 18M6 6l12 12" />
                      </svg>
                    </button>
                  </li>
                );
              })}
            </ol>

            <footer className="cart-drawer__foot">
              <div className="cart-drawer__totals">
                <span className="cart-drawer__totals-lbl">— Subtotal</span>
                <span className="cart-drawer__totals-rule" aria-hidden="true" />
                <span className="cart-drawer__totals-val">{formatPrice(total)}</span>
              </div>
              <p className="cart-drawer__caveat">
                Shipping &amp; taxes calculated at checkout.
              </p>
              <a
                href="/checkout"
                onClick={close}
                className="btn btn--primary btn--lg btn--full"
              >
                Proceed to checkout
                <svg className="arrow" width="20" height="14" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="1" y1="7" x2="20" y2="7" />
                  <polyline points="14 1 20 7 14 13" />
                </svg>
              </a>
              <button
                type="button"
                onClick={close}
                className="cart-drawer__keep"
              >
                Keep browsing the almanac
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
