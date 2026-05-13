import { useState, useCallback } from "react";
import ProductCard, { type ProductCardProduct } from "../components/ProductCard";

interface Props {
  nextPageUrl: string | null;
  totalProducts: number;
  pageSize: number;
  r2Url: string;
}

interface PageResponse {
  products: ProductCardProduct[];
  page: number;
  totalPages: number;
  hasMore: boolean;
}

export default function LoadMoreProducts({ nextPageUrl: initialUrl, totalProducts, pageSize, r2Url }: Props) {
  const [products, setProducts] = useState<ProductCardProduct[]>([]);
  const [nextUrl, setNextUrl] = useState<string | null>(initialUrl);
  const [loading, setLoading] = useState(false);

  const loadMore = useCallback(async () => {
    if (!nextUrl || loading) return;
    setLoading(true);
    try {
      const res = await fetch(nextUrl);
      const data: PageResponse = await res.json();
      setProducts(prev => [...prev, ...data.products]);

      if (data.hasMore) {
        const nextPage = data.page + 1;
        setNextUrl(nextUrl.replace(/\/\d+\.json$/, `/${nextPage}.json`));
      } else {
        setNextUrl(null);
      }
    } catch {
      // Silently fail — button stays visible for retry
    } finally {
      setLoading(false);
    }
  }, [nextUrl, loading]);

  const loadedSoFar = pageSize + products.length;
  const remaining = totalProducts - loadedSoFar;

  return (
    <>
      {products.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 lg:gap-5 mt-2.5 lg:mt-5">
          {products.map(p => (
            <ProductCard key={p.id} product={p} variant="grid" r2Url={r2Url} />
          ))}
        </div>
      )}

      {nextUrl && (
        <div className="flex justify-center mt-10">
          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
            className="font-body text-[13px] font-bold text-deep-plum bg-white border-[1.5px] border-cloud rounded-xl px-8 py-3 cursor-pointer hover:border-orchid hover:shadow-[0_2px_12px_rgba(155,77,130,0.1)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-cloud border-t-orchid rounded-full animate-spin" />
                Loading...
              </span>
            ) : (
              `Load More (${remaining} more)`
            )}
          </button>
        </div>
      )}
    </>
  );
}
