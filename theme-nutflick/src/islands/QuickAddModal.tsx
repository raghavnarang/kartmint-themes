import { useState, useEffect, useCallback } from "react";
import { addToCart } from "@kartmint/storefront-kit";

interface QuickAddVariant {
  id: number;
  name: string;
  price: number;
  mrp: number | null;
}

interface QuickAddProduct {
  productId: number;
  name: string;
  altName: string | null;
  slug: string;
  image: string | null;
  baseUnit: string;
  category?: string;
  variants: QuickAddVariant[];
}

interface Props {
  r2Url: string;
}

function fmt(paise: number): string {
  return `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;
}

export default function QuickAddModal({ r2Url }: Props) {
  const [product, setProduct] = useState<QuickAddProduct | null>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [closing, setClosing] = useState(false);
  const [entered, setEntered] = useState(false);

  const isOpen = product !== null;

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail as QuickAddProduct;
      setProduct(detail);
      setSelectedIdx(0);
      setQuantity(1);
      setAdded(false);
      setClosing(false);
      setEntered(false);
      document.body.style.overflow = "hidden";
    };
    window.addEventListener("open-quick-add", handler);
    return () => window.removeEventListener("open-quick-add", handler);
  }, []);

  // Two-phase mount: render closed first frame, flip to entered next frame.
  useEffect(() => {
    if (!isOpen || entered || closing) return;
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setEntered(true));
    });
    return () => cancelAnimationFrame(id);
  }, [isOpen, entered, closing]);

  const close = useCallback(() => {
    setClosing(true);
    setEntered(false);
    setTimeout(() => {
      setProduct(null);
      setClosing(false);
      document.body.style.overflow = "";
    }, 320);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, close]);

  const handleAdd = useCallback(() => {
    if (!product) return;
    const v = product.variants[selectedIdx];
    if (!v) return;

    const oosSet = (window as unknown as { __oosVariants__?: Set<number> }).__oosVariants__;
    if (oosSet?.has(v.id)) return;

    addToCart({
      productId: product.productId,
      variantId: v.id,
      name: product.name,
      variantName: v.name,
      slug: product.slug,
      price: v.price,
      quantity,
      image: product.image || "",
      baseUnit: product.baseUnit,
    });

    document.dispatchEvent(new CustomEvent("cart-updated"));
    setAdded(true);
    setTimeout(() => {
      close();
      setTimeout(() => window.dispatchEvent(new CustomEvent("open-cart-drawer")), 320);
    }, 900);
  }, [product, selectedIdx, quantity, close]);

  if (!isOpen) return null;

  const v = product.variants[selectedIdx];
  if (!v) return null;

  const oosSet = (window as unknown as { __oosVariants__?: Set<number> }).__oosVariants__;
  const isOos = oosSet?.has(v.id) ?? false;
  const discount = v.mrp && v.mrp > v.price ? Math.round(((v.mrp - v.price) / v.mrp) * 100) : 0;
  const imgSrc = product.image ? `${r2Url}/${product.image}` : "";
  const totalPrice = v.price * quantity;

  const stateClass = closing
    ? "qa-modal--closing"
    : entered
      ? "qa-modal--open"
      : "qa-modal--entering";

  return (
    <div
      className={`qa-modal ${stateClass}`}
      role="dialog"
      aria-modal="true"
      aria-label="Select variant"
    >
      <div className="qa-modal__scrim" onClick={close} aria-hidden="true" />
      <div className="qa-modal__sheet" onClick={(e) => e.stopPropagation()}>
        <div className="qa-modal__handle" aria-hidden="true" />

        <div className="qa-modal__head">
          <div className="qa-modal__thumb">
            {imgSrc ? (
              <img src={imgSrc} alt={product.name} loading="eager" />
            ) : (
              <span className="qa-modal__thumb-fallback" aria-hidden="true">·</span>
            )}
            {added && <span className="qa-modal__stamp" aria-hidden="true">Added</span>}
          </div>

          <div className="qa-modal__product">
            {product.category && (
              <span className="qa-modal__eyebrow">— {product.category}</span>
            )}
            <h2 className="qa-modal__name" dangerouslySetInnerHTML={{ __html: product.name }} />
            <div className="qa-modal__price-row">
              <span className="qa-modal__price">{fmt(v.price)}</span>
              {v.mrp && v.mrp > v.price && (
                <>
                  <span className="qa-modal__mrp">{fmt(v.mrp)}</span>
                  <span className="qa-modal__discount">{discount}% off</span>
                </>
              )}
            </div>
          </div>

          <button type="button" className="qa-modal__close" onClick={close} aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="qa-modal__divider" aria-hidden="true">
          <span className="qa-modal__divider-label">— Choose your size</span>
          <span className="qa-modal__divider-rule" />
          <span className="qa-modal__divider-meta">
            {product.variants.length} {product.variants.length === 1 ? "option" : "options"}
          </span>
        </div>

        <div className="qa-modal__variants" role="radiogroup" aria-label="Variant">
          {product.variants.map((vr, vi) => {
            const varOos = oosSet?.has(vr.id) ?? false;
            const isSelected = selectedIdx === vi;
            return (
              <button
                key={vr.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={varOos}
                onClick={() => {
                  setSelectedIdx(vi);
                  setAdded(false);
                }}
                className={`qa-variant${isSelected ? " qa-variant--selected" : ""}${varOos ? " qa-variant--oos" : ""}`}
              >
                <span className="qa-variant__name">{vr.name}</span>
                <span className="qa-variant__price">
                  {fmt(vr.price)}
                  {vr.mrp && vr.mrp > vr.price && <em className="qa-variant__mrp">{fmt(vr.mrp)}</em>}
                </span>
                {varOos && <span className="qa-variant__oos">Sold out</span>}
              </button>
            );
          })}
        </div>

        <div className="qa-modal__qty-row">
          <span className="qa-modal__qty-label">— Quantity</span>
          <div className="qa-modal__qty">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
            >
              −
            </button>
            <span className="qa-modal__qty-value">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={isOos || added}
          className={`qa-modal__cta${added ? " qa-modal__cta--added" : ""}${isOos ? " qa-modal__cta--oos" : ""}`}
        >
          {added ? (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>In your basket</span>
            </>
          ) : isOos ? (
            <span>Sold out</span>
          ) : (
            <>
              <span>Add to basket</span>
              <span className="qa-modal__cta-rule" aria-hidden="true" />
              <span className="qa-modal__cta-total">{fmt(totalPrice)}</span>
              <svg className="qa-modal__cta-arrow" width="18" height="12" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="1" y1="7" x2="20" y2="7" />
                <polyline points="14 1 20 7 14 13" />
              </svg>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
