import { useState, useEffect, useRef } from "react";
import { addToCart } from "@kartmint/storefront-kit";

interface BuyAgainProduct {
  id: number;
  slug: string;
  name: string;
  shortName: string | null;
  altName: string | null;
  baseUnit: string;
  variants: { id: number; name: string; price: number; mrp: number | null }[];
  images: { imageKey: string; altText: string | null }[];
  lastOrderedAt?: string | null;
  lastOrderedRelative?: string | null;
  timesOrdered?: number;
}

interface Props {
  apiBase: string;
  r2Url: string;
  customerUrl: string;
}

const BUY_AGAIN_TOKEN_KEY = "kartmint_buy_again_token";
const DISMISS_KEY = "kartmint_buy_again_dismissed";

function formatPrice(paise: number): string {
  return "₹" + Math.round(paise / 100).toLocaleString("en-IN");
}

function getCustomerName(): string {
  try {
    const raw = localStorage.getItem("kartmint_customer");
    if (raw) {
      const c = JSON.parse(raw);
      const first = (c.name || c.email || "").split(" ")[0];
      if (first) return first;
    }
  } catch {}
  return "";
}

export default function BuyAgain({ apiBase, r2Url, customerUrl }: Props) {
  const [products, setProducts] = useState<BuyAgainProduct[]>([]);
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [name, setName] = useState("");
  const [allAdded, setAllAdded] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const token = localStorage.getItem(BUY_AGAIN_TOKEN_KEY);
    if (!token) return;
    if (sessionStorage.getItem(DISMISS_KEY)) return;

    setName(getCustomerName());

    fetch(`${apiBase}/api/buy-again?token=${encodeURIComponent(token)}`, {
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data: { items?: BuyAgainProduct[] }) => {
        const items = data.items ?? [];
        if (items.length === 0) return;
        setProducts(items);
        requestAnimationFrame(() => {
          setTimeout(() => setVisible(true), 120);
        });
      })
      .catch(() => {});
  }, [apiBase]);

  const handleDismiss = () => {
    setVisible(false);
    sessionStorage.setItem(DISMISS_KEY, "1");
    setTimeout(() => setDismissed(true), 360);
  };

  const handleAddOne = (p: BuyAgainProduct) => {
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

  if (dismissed || products.length === 0) return null;

  const itemWord = products.length === 1 ? "item" : "items";

  return (
    <div className={`ba-bar${visible ? " is-visible" : ""}`}>
      <div className="ba-bar__inner">
        <div className="ba-bar__panel">
          <div className="ba-bar__head">
            <div className="ba-bar__heading">
              <span className="ba-bar__eyebrow">
                — Buy again{name && <em>{name}</em>}
              </span>
              <h3 className="ba-bar__title">
                Restock the <em>regulars.</em>
                <span className="meta">
                  {products.length} {itemWord} from your last order
                </span>
              </h3>
            </div>
            <button
              type="button"
              className="ba-bar__close"
              onClick={handleDismiss}
              aria-label="Dismiss buy again"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div ref={railRef} className="ba-bar__rail">
            {products.map((p) => {
              const v = p.variants[0];
              if (!v) return null;
              const image = p.images[0];
              const displayName = p.shortName || p.altName || p.name;
              return (
                <button
                  key={`${p.id}-${v.id}`}
                  type="button"
                  className="ba-pill"
                  onClick={() => handleAddOne(p)}
                  aria-label={`Add ${displayName} to cart`}
                >
                  <span className="ba-pill__media">
                    {image && (
                      <img
                        src={`${r2Url}/${image.imageKey}`}
                        alt={image.altText || displayName}
                        loading="lazy"
                      />
                    )}
                  </span>
                  <span className="ba-pill__text">
                    <span className="ba-pill__name">{displayName}</span>
                    <span className="ba-pill__price">{formatPrice(v.price)}</span>
                  </span>
                  <span className="ba-pill__add" aria-hidden="true">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="ba-bar__foot">
            <button
              type="button"
              className={`ba-bar__addall${allAdded ? " is-added" : ""}`}
              onClick={handleAddAll}
            >
              {allAdded ? (
                "All added"
              ) : (
                <>
                  Add all {products.length} to cart
                  <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M5 12h14M13 5l7 7-7 7" />
                  </svg>
                </>
              )}
            </button>
            <a href={customerUrl} className="ba-bar__history">
              View order history →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
