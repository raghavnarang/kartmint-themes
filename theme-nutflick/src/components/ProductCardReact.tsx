/**
 * React mirror of ProductCard.astro (harvest variant).
 * Used by islands that append cards client-side (e.g. LoadMoreProducts).
 * Markup mirrors `.h-card` BEM exactly so SSR + client cards look identical.
 */

interface Variant {
  id: number;
  name: string;
  price: number;
  mrp: number | null;
}

interface Image {
  imageKey: string;
  altText: string | null;
}

export interface ProductCardProduct {
  id: number;
  slug: string;
  name: string;
  shortName: string | null;
  altName: string | null;
  categoryName?: string;
  baseUnit: string;
  shortDesc: string | null;
  tags: string[] | string | null;
  variants: Variant[];
  images: Image[];
}

type BgVariant = "cream" | "forest" | "terra" | "saffron";

interface Props {
  product: ProductCardProduct;
  r2Url: string;
  bgVariant?: BgVariant;
}

function imgUrl(r2Url: string, key: string) {
  return `${r2Url}/${key}`;
}
function formatPrice(paise: number) {
  return `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;
}

export default function ProductCardReact({ product: p, r2Url, bgVariant = "cream" }: Props) {
  const v = p.variants[0];
  if (!v) return null;

  const image = p.images[0];
  const href = `/products/${p.slug}`;
  const displayName = p.shortName || p.name;
  const cat = p.categoryName;
  const priceStr = formatPrice(v.price);
  const weight = v.name && v.name !== "Default" ? v.name : (p.baseUnit || "");

  const quickAddPayload = JSON.stringify({
    productId: p.id,
    name: p.name,
    altName: p.altName ?? null,
    slug: p.slug,
    image: image?.imageKey ?? null,
    baseUnit: p.baseUnit,
    category: p.categoryName,
    variants: p.variants.map((vr) => ({ id: vr.id, name: vr.name, price: vr.price, mrp: vr.mrp })),
  });

  return (
    <a href={href} className={`h-card h-card--bg-${bgVariant}`}>
      <div className="h-card__media">
        {image ? (
          <img
            src={imgUrl(r2Url, image.imageKey)}
            alt={image.altText || displayName}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div style={{ width: "60%", height: "60%", background: "rgba(0,0,0,0.05)", borderRadius: "50%" }} aria-hidden="true" />
        )}
        <button
          type="button"
          className="h-card__add js-quick-add"
          aria-label="Add to cart"
          data-quick-add={quickAddPayload}
          onClick={(e) => e.preventDefault()}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>
      <div className="h-card__info">
        {cat && <div className="h-card__cat">{cat}</div>}
        <div className="h-card__name" dangerouslySetInnerHTML={{ __html: displayName }} />
        <div className="h-card__meta">
          <span className="h-card__price">{priceStr}</span>
          {weight && <span className="h-card__weight">/ {weight}</span>}
        </div>
      </div>
    </a>
  );
}
