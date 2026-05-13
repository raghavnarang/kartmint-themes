/**
 * React equivalent of ProductCard.astro — reusable in React islands
 * (BuyAgain, etc.) where Astro components can't be used.
 *
 * Mirrors the exact markup, classes, and quick-add behaviour of ProductCard.astro.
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

interface Props {
  product: ProductCardProduct;
  variant: "slider" | "grid";
  r2Url: string;
}

const TAG_COLORS: Record<string, string> = {
  BESTSELLER: "bg-orchid",
  NEW: "bg-success",
  POPULAR: "bg-saffron",
  SALE: "bg-red-500",
  LIMITED: "bg-amber-600",
};
const DEFAULT_TAG_COLOR = "bg-deep-plum/70";

function imgUrl(r2Url: string, key: string) {
  return `${r2Url}/${key}`;
}

function formatPrice(paise: number) {
  return Math.round(paise / 100).toLocaleString("en-IN");
}

export default function ProductCard({ product: p, variant, r2Url }: Props) {
  const v = p.variants[0];
  if (!v) return null;

  const oosSet = (window as any).__oosVariants__ as Set<number> | undefined;
  const allOos = oosSet && p.variants.length > 0 && p.variants.every((vr) => oosSet.has(vr.id));

  const image = p.images[0];
  const href = `/products/${p.slug}`;
  const displayName = p.shortName || p.name;

  const quickAddData = JSON.stringify({
    productId: p.id,
    name: p.name,
    altName: p.altName || null,
    slug: p.slug,
    image: image?.imageKey || null,
    baseUnit: p.baseUnit,
    variants: p.variants.map((vr) => ({ id: vr.id, name: vr.name, price: vr.price, mrp: vr.mrp })),
  });

  const rawTags: string[] = Array.isArray(p.tags)
    ? p.tags
    : typeof p.tags === "string"
      ? JSON.parse(p.tags)
      : [];
  const topTag = rawTags[0]?.toUpperCase();
  const tagColor = topTag ? (TAG_COLORS[topTag] ?? DEFAULT_TAG_COLOR) : "";

  const priceFmt = formatPrice(v.price);
  const mrpFmt = v.mrp ? formatPrice(v.mrp) : null;
  const disc = v.mrp && v.mrp > v.price ? Math.round(((v.mrp - v.price) / v.mrp) * 100) : null;

  const isSlider = variant === "slider";

  return (
    <a
      href={href}
      className={`group rounded-xl lg:rounded-2xl bg-white border border-cloud lg:border-[1.5px] overflow-hidden cursor-pointer transition-all duration-300 relative active:scale-[0.97] hover:shadow-[0_4px_24px_rgba(61,31,58,0.1)] no-underline flex flex-col ${
        isSlider ? "w-50 lg:w-65 shrink-0" : ""
      }`}
    >
      {/* Tag badge */}
      {topTag && (
        <span
          className={`absolute z-2 font-body font-bold tracking-[1px] uppercase rounded-full text-white shadow-sm ${
            isSlider
              ? "top-2.5 left-2.5 lg:top-3.5 lg:left-3.5 text-[8px] lg:text-[10px] py-0.5 px-2 lg:py-1 lg:px-3"
              : "top-2 left-2 lg:top-3.5 lg:left-3.5 text-[7px] lg:text-[10px] py-0.5 px-1.5 lg:py-1 lg:px-3"
          } ${tagColor}`}
        >
          {topTag}
        </span>
      )}

      {/* Image area */}
      <div
        className={`bg-[linear-gradient(135deg,#FDE8F0,#F5D6E8)] relative overflow-hidden ${
          isSlider ? "h-50 lg:h-70" : "aspect-square"
        } ${allOos ? "grayscale-[60%] opacity-70" : ""}`}
      >
        {image ? (
          <img
            src={imgUrl(r2Url, image.imageKey)}
            alt={image.altText || displayName}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-mist">
            <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
          </div>
        )}
        {allOos ? (
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-body font-bold text-white text-[10px] lg:text-sm bg-deep-plum/80 px-2 py-1 lg:px-4 lg:py-2 rounded-full tracking-wide uppercase z-10 whitespace-nowrap">
            Sold Out
          </span>
        ) : (
          <button
            type="button"
            className="js-quick-add absolute bottom-2 right-2 lg:bottom-3 lg:right-3 w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-white shadow-[0_2px_8px_rgba(61,31,58,0.15)] flex items-center justify-center cursor-pointer border-none active:scale-90 transition-transform"
            data-quick-add={quickAddData}
            onClick={(e) => e.preventDefault()}
          >
            <svg className="w-4 h-4 lg:w-4.5 lg:h-4.5" viewBox="0 0 24 24" fill="none" stroke="#8B2FC9" strokeWidth="2" strokeLinecap="round">
              <path d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
            </svg>
          </button>
        )}
      </div>

      {/* Details */}
      <div
        className={`flex flex-col flex-1 ${
          isSlider
            ? "py-3 px-3 pb-3.5 lg:py-4 lg:px-4.5 lg:pb-5"
            : "py-2.5 px-2.5 pb-3 lg:py-4 lg:px-4.5 lg:pb-5"
        }`}
      >
        {p.categoryName && (
          <span
            className={`font-body font-semibold text-orchid block mb-0.5 ${
              isSlider ? "text-[9px] lg:text-[11px]" : "text-[8px] lg:text-[11px]"
            }`}
          >
            {p.categoryName}
          </span>
        )}
        {p.altName && (
          <span
            className={`font-hindi font-semibold text-deep-plum block leading-snug ${
              isSlider ? "text-[13px] lg:text-[15px]" : "text-[12px] lg:text-[15px]"
            }`}
          >
            {p.altName}
          </span>
        )}
        <span
          className={`font-body text-mahak-slate block leading-snug ${
            isSlider ? "text-[11px] lg:text-[13px]" : "text-[10px] lg:text-[13px]"
          }`}
        >
          {displayName}
        </span>
        {p.shortDesc && (
          <span
            className={`font-body text-dusty block leading-[1.4] mt-1 ${
              isSlider
                ? "text-[9px] lg:text-[10px] mb-2 lg:mb-3"
                : "text-[8px] lg:text-[10px] mb-2 lg:mb-3 max-lg:hidden"
            }`}
          >
            {p.shortDesc}
          </span>
        )}
        <div
          className={`flex items-center mt-auto ${
            isSlider ? "gap-1.5 lg:gap-2" : "gap-1 lg:gap-2 flex-wrap"
          }`}
        >
          <span
            className={`font-body font-bold text-deep-plum -tracking-[.3px] ${
              isSlider ? "text-[18px] lg:text-[22px]" : "text-[16px] lg:text-[22px]"
            }`}
          >
            {"\u20B9"}{priceFmt}
          </span>
          {mrpFmt && (
            <span
              className={`font-body text-dusty line-through ${
                isSlider ? "text-[11px] lg:text-[13px]" : "text-[10px] lg:text-[13px]"
              }`}
            >
              {"\u20B9"}{mrpFmt}
            </span>
          )}
          {disc && (
            <span className="font-body text-[8px] lg:text-[10px] font-bold text-success ml-auto bg-success/10 px-1.5 py-0.5 lg:px-2 lg:py-0.5 rounded-md">
              {disc}% off
            </span>
          )}
        </div>
      </div>
    </a>
  );
}
