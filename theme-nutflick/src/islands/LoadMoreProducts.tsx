import { useState, useCallback } from "react";
import ProductCardReact, { type ProductCardProduct } from "../components/ProductCardReact";

interface Props {
  nextPageUrl: string | null;
  totalProducts: number;
  pageSize: number;
  initialPage?: number;
  totalPages: number;
  r2Url: string;
  /** Index offset so client-rendered cards continue the SSR bgVariant rotation. */
  bgOffset?: number;
}

interface PageResponse {
  products: ProductCardProduct[];
  page: number;
  totalPages: number;
  hasMore: boolean;
}

const BG_CYCLE = ["cream", "forest", "terra", "saffron"] as const;

export default function LoadMoreProducts({
  nextPageUrl: initialUrl,
  totalProducts,
  pageSize,
  initialPage = 1,
  totalPages,
  r2Url,
  bgOffset = 0,
}: Props) {
  const [products, setProducts] = useState<ProductCardProduct[]>([]);
  const [nextUrl, setNextUrl] = useState<string | null>(initialUrl);
  const [page, setPage] = useState(initialPage);
  const [loading, setLoading] = useState(false);

  const loadMore = useCallback(async () => {
    if (!nextUrl || loading) return;
    setLoading(true);
    try {
      const res = await fetch(nextUrl);
      const data: PageResponse = await res.json();
      setProducts((prev) => [...prev, ...data.products]);
      setPage(data.page);

      if (data.hasMore) {
        const nextN = data.page + 1;
        setNextUrl(nextUrl.replace(/\/\d+\.json$/, `/${nextN}.json`));
      } else {
        setNextUrl(null);
      }
    } catch {
      /* button stays for retry */
    } finally {
      setLoading(false);
    }
  }, [nextUrl, loading]);

  const loadedSoFar = pageSize + products.length;
  const remaining = Math.max(0, totalProducts - loadedSoFar);
  const showingNow = Math.min(loadedSoFar, totalProducts);

  return (
    <>
      {products.length > 0 && (
        <div className="h-grid" style={{ marginTop: "24px" }}>
          {products.map((p, i) => (
            <ProductCardReact
              key={p.id}
              product={p}
              r2Url={r2Url}
              bgVariant={BG_CYCLE[(bgOffset + i) % BG_CYCLE.length]}
            />
          ))}
        </div>
      )}

      {nextUrl ? (
        <div className="larder__more">
          <span className="larder__more-meta">
            Page <em>{page}</em> of <em>{totalPages}</em> · Showing <em>{showingNow}</em> of <em>{totalProducts}</em>
          </span>
          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
            className="btn btn--outline btn--lg larder__loadbtn"
          >
            {loading ? (
              <>
                <span className="spinner" aria-hidden="true" />
                Loading…
              </>
            ) : (
              <>
                Load {remaining} more
                <svg className="arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginLeft: 10 }}>
                  <path d="M5 12h14M13 5l7 7-7 7" />
                </svg>
              </>
            )}
          </button>
        </div>
      ) : (
        products.length > 0 && (
          <div className="larder__end">
            <p className="quote">— end of the larder —</p>
            <span className="mono">
              All <em style={{ fontFamily: "var(--font-display)", fontStyle: "italic", color: "var(--terracotta-600)", letterSpacing: 0, textTransform: "none", fontSize: "var(--text-base)" }}>{totalProducts}</em> shown
            </span>
          </div>
        )
      )}
    </>
  );
}
