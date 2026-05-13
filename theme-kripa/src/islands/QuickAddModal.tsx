import { useState, useEffect, useCallback } from "react";
import { addToCart } from "@kartmint/storefront-kit";

interface VariantData {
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
  variants: VariantData[];
}

function fmt(paise: number) {
  return `\u20B9${Math.round(paise / 100).toLocaleString("en-IN")}`;
}

interface Props {
  r2Url: string;
}

export default function QuickAddModal({ r2Url }: Props) {
  const [product, setProduct] = useState<QuickAddProduct | null>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [closing, setClosing] = useState(false);

  const isOpen = product !== null;

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail as QuickAddProduct;
      setProduct(detail);
      setSelectedIdx(0);
      setQuantity(1);
      setAdded(false);
      setClosing(false);
      document.body.style.overflow = "hidden";
    };
    window.addEventListener("open-quick-add", handler);
    return () => window.removeEventListener("open-quick-add", handler);
  }, []);

  const close = useCallback(() => {
    setClosing(true);
    setTimeout(() => {
      setProduct(null);
      setClosing(false);
      document.body.style.overflow = "";
    }, 200);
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

    const oosSet = (window as any).__oosVariants__ as Set<number> | undefined;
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
      // Open cart drawer after modal close animation finishes
      setTimeout(() => window.dispatchEvent(new CustomEvent("open-cart-drawer")), 250);
    }, 800);
  }, [product, selectedIdx, quantity, close]);

  if (!isOpen) return null;

  const v = product.variants[selectedIdx];
  if (!v) return null;

  const discount = v.mrp && v.mrp > v.price ? Math.round(((v.mrp - v.price) / v.mrp) * 100) : 0;
  const imgSrc = product.image ? `${r2Url}/${product.image}` : "";
  const oosSet = (window as any).__oosVariants__ as Set<number> | undefined;
  const isOos = oosSet?.has(v.id) ?? false;
  const cols = Math.min(product.variants.length, 3);

  return (
    <div
      onClick={close}
      className={`fixed inset-0 z-[10000] flex items-end lg:items-center justify-center ${closing ? "qa-overlay-out" : "qa-overlay-in"}`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`bg-white rounded-t-[20px] lg:rounded-[20px] w-full max-w-[480px] py-5 px-6 pb-6 max-h-[85vh] overflow-y-auto lg:shadow-2xl ${closing ? "qa-sheet-out" : "qa-sheet-in"}`}
      >
        {/* Drag handle — mobile only */}
        <div className="w-10 h-1 rounded-sm bg-[#E8DDE5] mx-auto mb-4 lg:hidden" />

        {/* Product header */}
        <div className="flex gap-3 mb-5">
          {imgSrc ? (
            <img
              src={imgSrc}
              alt={product.name}
              className="w-16 h-16 rounded-[14px] object-cover shrink-0 border-[1.5px] border-[#E8DDE5]"
            />
          ) : (
            <div className="w-16 h-16 rounded-[14px] bg-[linear-gradient(135deg,#FDE8F0,#F5D6E8)] shrink-0 flex items-center justify-center text-[#C4B5C0]">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
            </div>
          )}
          <div className="flex-1 min-w-0">
            {product.altName && (
              <span className="font-['Noto_Serif_Devanagari'] text-[15px] font-semibold text-[#3D1F3A] block mb-0.5 leading-snug">{product.altName}</span>
            )}
            <span className="font-sans text-[12px] text-[#5A4558] block mb-1.5">{product.name}</span>
            <div className="flex items-baseline gap-2">
              <span className="font-sans text-[18px] font-bold text-[#3D1F3A]">{fmt(v.price)}</span>
              {v.mrp && v.mrp > v.price && (
                <>
                  <span className="font-sans text-[12px] text-[#C4B5C0] line-through">{fmt(v.mrp)}</span>
                  <span className="font-sans text-[11px] font-bold text-[#4A7A5C]">{discount}% off</span>
                </>
              )}
            </div>
          </div>
          <button
            onClick={close}
            className="w-8 h-8 rounded-lg bg-[#F5F0F4] flex items-center justify-center cursor-pointer shrink-0 self-start border-none"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5A4558" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        {/* Variant selector */}
        <span className="font-sans text-[11px] font-bold text-[#3D1F3A] tracking-[.5px] uppercase block mb-2.5">Select Size</span>
        <div
          className="grid gap-2 mb-5"
          style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
        >
          {product.variants.map((vr, vi) => {
            const varOos = oosSet?.has(vr.id) ?? false;
            const isSelected = selectedIdx === vi;
            return (
              <button
                key={vr.id}
                type="button"
                onClick={() => { setSelectedIdx(vi); setAdded(false); }}
                disabled={varOos}
                className="py-2.5 px-2 rounded-[10px] cursor-pointer text-center transition-all duration-200 border-none"
                style={{
                  background: isSelected ? "#fff" : "#F5F0F4",
                  border: isSelected ? "1.5px solid #5C2D5E" : "1.5px solid transparent",
                  boxShadow: isSelected ? "0 2px 12px rgba(92,45,94,0.12)" : "none",
                  opacity: varOos ? 0.5 : 1,
                  cursor: varOos ? "not-allowed" : "pointer",
                }}
              >
                <span
                  className="font-sans text-[13px] font-bold text-[#3D1F3A] block leading-snug"
                  style={{ textDecoration: varOos ? "line-through" : "none" }}
                >{vr.name}</span>
                <div className="flex items-baseline justify-center gap-1 mt-0.5">
                  <span className="font-sans text-[12px] font-semibold text-[#5A4558]">{fmt(vr.price)}</span>
                  {vr.mrp && vr.mrp > vr.price && (
                    <span className="font-sans text-[10px] text-[#C4B5C0] line-through">{fmt(vr.mrp)}</span>
                  )}
                </div>
                {varOos && (
                  <span className="font-sans text-[10px] font-bold text-[#B94A4A] mt-0.5 block">Out of Stock</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Quantity picker */}
        <div className="flex items-center justify-between mb-5">
          <span className="font-sans text-[11px] font-bold text-[#3D1F3A] tracking-[.5px] uppercase">Quantity</span>
          <div className="flex items-center gap-0 border border-[#E8DDE5] rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-8 h-8 flex items-center justify-center cursor-pointer border-none bg-[#F5F0F4] text-[#3D1F3A] font-bold text-base hover:bg-[#E8DDE5] transition-colors"
            >-</button>
            <span className="w-9 h-8 flex items-center justify-center font-sans text-[13px] font-bold text-[#3D1F3A] bg-white">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="w-8 h-8 flex items-center justify-center cursor-pointer border-none bg-[#F5F0F4] text-[#3D1F3A] font-bold text-base hover:bg-[#E8DDE5] transition-colors"
            >+</button>
          </div>
        </div>

        {/* Add to Cart CTA */}
        <button
          type="button"
          onClick={handleAdd}
          disabled={isOos || added}
          className="w-full py-3.5 rounded-[10px] border-none cursor-pointer text-white font-sans text-[14px] font-semibold tracking-[.3px] flex items-center justify-center gap-2"
          style={{
            background: added
              ? "#4A7A5C"
              : isOos
                ? "#C4B5C0"
                : "linear-gradient(135deg, #5C2D5E, #7A3B6A)",
            boxShadow: isOos || added ? "none" : "0 4px 16px rgba(92,45,94,0.35)",
            cursor: isOos ? "not-allowed" : "pointer",
            transition: "background .2s, box-shadow .2s",
          }}
        >
          {added ? (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              Added to Cart!
            </>
          ) : isOos ? (
            "Out of Stock"
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"/></svg>
              Add to Cart — {fmt(v.price * quantity)}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
