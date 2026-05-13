import { useState, useEffect, useRef } from "react";
import { addToCart } from "@kartmint/storefront-kit";
import type { ProductCardProduct } from "../components/ProductCard";

interface Props {
  apiBase: string;
  r2Url: string;
}

const BUY_AGAIN_TOKEN_KEY = "kartmint_buy_again_token";
const DISMISS_KEY = "kartmint_buy_again_dismissed";

function formatPrice(paise: number) {
  return "\u20B9" + Math.round(paise / 100).toLocaleString("en-IN");
}

export default function BuyAgain({ apiBase, r2Url }: Props) {
  const [products, setProducts] = useState<ProductCardProduct[]>([]);
  const [visible, setVisible] = useState(false);
  const [allAdded, setAllAdded] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const token = localStorage.getItem(BUY_AGAIN_TOKEN_KEY);
    if (!token) return;

    // Don't show if dismissed this session
    if (sessionStorage.getItem(DISMISS_KEY)) return;

    fetch(`${apiBase}/api/buy-again?token=${encodeURIComponent(token)}`, {
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data: { items: ProductCardProduct[] }) => {
        const items = data.items ?? [];
        if (items.length === 0) return;
        setProducts(items);
        // Delay slide-in for smooth entrance
        requestAnimationFrame(() => {
          setTimeout(() => setVisible(true), 100);
        });
      })
      .catch(() => {});
  }, [apiBase]);

  const handleDismiss = () => {
    setVisible(false);
    sessionStorage.setItem(DISMISS_KEY, "1");
    setTimeout(() => setDismissed(true), 300);
  };

  const handleAddAll = () => {
    for (const p of products) {
      const v = p.variants[0];
      if (!v) continue;
      addToCart({
        productId: p.id,
        variantId: v.id,
        name: p.name,
        variantName: v.name,
        slug: p.slug,
        price: v.price,
        quantity: 1,
        image: p.images[0]?.imageKey || "",
        baseUnit: p.baseUnit,
      });
    }
    document.dispatchEvent(new CustomEvent("cart-updated"));
    window.dispatchEvent(new CustomEvent("open-cart-drawer"));
    setAllAdded(true);
    setTimeout(() => {
      setAllAdded(false);
      handleDismiss();
    }, 1200);
  };

  const handleAddOne = (p: ProductCardProduct) => {
    const v = p.variants[0];
    if (!v) return;
    addToCart({
      productId: p.id,
      variantId: v.id,
      name: p.name,
      variantName: v.name,
      slug: p.slug,
      price: v.price,
      quantity: 1,
      image: p.images[0]?.imageKey || "",
      baseUnit: p.baseUnit,
    });
    document.dispatchEvent(new CustomEvent("cart-updated"));
    window.dispatchEvent(new CustomEvent("open-cart-drawer"));
  };

  if (dismissed || products.length === 0) return null;

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-40 transition-transform duration-300 ease-out ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="max-w-2xl mx-auto px-3 pb-3 lg:px-4 lg:pb-4">
        <div className="bg-white rounded-2xl shadow-xl border border-cloud/80 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 pt-3 pb-2 lg:px-5 lg:pt-4 lg:pb-2.5">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-orchid" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
              </svg>
              <span className="font-body text-[13px] lg:text-[14px] font-semibold text-deep-plum">
                Order again?
              </span>
              <span className="font-body text-[11px] lg:text-[12px] text-dusty">
                {products.length} {products.length === 1 ? "item" : "items"} from your last order
              </span>
            </div>
            <button
              type="button"
              onClick={handleDismiss}
              className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-pearl transition-colors cursor-pointer border-none bg-transparent"
            >
              <svg className="w-3.5 h-3.5 text-dusty" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Product thumbnails — scrollable */}
          <div
            ref={scrollRef}
            className="flex gap-2 px-4 pb-3 lg:px-5 lg:pb-3.5 overflow-x-auto scrollbar-hide"
          >
            {products.map((p) => {
              const v = p.variants[0];
              if (!v) return null;
              const image = p.images[0];
              const displayName = p.altName || p.shortName || p.name;
              return (
                <button
                  key={`${p.id}-${v.id}`}
                  type="button"
                  onClick={() => handleAddOne(p)}
                  className="shrink-0 flex items-center gap-2 rounded-xl border border-cloud hover:border-orchid/40 bg-snow-petal hover:bg-petal-white transition-all px-2 py-1.5 lg:px-2.5 lg:py-2 cursor-pointer group"
                >
                  {/* Thumbnail */}
                  <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-lg overflow-hidden bg-[linear-gradient(135deg,#FDE8F0,#F5D6E8)] shrink-0">
                    {image ? (
                      <img
                        src={`${r2Url}/${image.imageKey.replace(".webp", "-thumb.webp")}`}
                        alt={displayName}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-mist">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <rect x="3" y="3" width="18" height="18" rx="2" />
                          <circle cx="8.5" cy="8.5" r="1.5" />
                          <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                        </svg>
                      </div>
                    )}
                  </div>
                  {/* Name + price */}
                  <div className="text-left min-w-0">
                    <span className="font-body text-[10px] lg:text-[11px] text-deep-plum block truncate max-w-24 lg:max-w-32 leading-tight">
                      {displayName}
                    </span>
                    <span className="font-body text-[11px] lg:text-[12px] font-bold text-deep-plum">
                      {formatPrice(v.price)}
                    </span>
                  </div>
                  {/* Add icon */}
                  <svg className="w-3.5 h-3.5 text-orchid shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </button>
              );
            })}
          </div>

          {/* Add All bar */}
          <div className="px-4 pb-3 lg:px-5 lg:pb-4">
            <button
              type="button"
              onClick={handleAddAll}
              className={`w-full rounded-xl py-2.5 text-[12px] lg:text-[13px] font-semibold cursor-pointer border-none transition-all duration-300 ${
                allAdded
                  ? "bg-success text-white"
                  : "bg-deep-plum text-snow-petal hover:bg-orchid"
              }`}
            >
              {allAdded ? "All Added!" : `Add All ${products.length} Items to Cart`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
