import { useState, useEffect, useRef } from "react";
import { prefixSearch } from "@kartmint/storefront-kit";
import ProductCard, { type ProductCardProduct } from "../components/ProductCard";

interface Props {
  apiBase: string;
  r2Url: string;
  popularSearches?: string[];
}

export default function SearchResults({ apiBase, r2Url, popularSearches = [] }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ProductCardProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Read initial ?q= from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q") || "";
    if (q) {
      setQuery(q);
    }
    inputRef.current?.focus();
  }, []);

  // Debounced search on query change
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }

    const timeout = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await prefixSearch(query.trim(), 24, apiBase);
        setResults(data as unknown as ProductCardProduct[]);
        setSearched(true);
      } catch {
        setResults([]);
        setSearched(true);
      } finally {
        setLoading(false);
      }

      const url = new URL(window.location.href);
      url.searchParams.set("q", query.trim());
      history.replaceState(null, "", url.toString());
    }, 600);

    return () => clearTimeout(timeout);
  }, [query, apiBase]);

  return (
    <div>
      {/* Search input */}
      <div className="relative max-w-[560px] mx-auto mb-8">
        <svg
          className="absolute left-4 top-1/2 -translate-y-1/2 text-dusty"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for attars, perfumes, dhoop..."
          className="w-full font-body text-[15px] max-md:text-[14px] text-charcoal bg-white border border-cloud rounded-xl py-3.5 pl-12 pr-10 outline-none placeholder:text-mist focus:border-orchid focus:shadow-[0_0_0_3px_rgba(155,77,130,0.1)] transition-all duration-200"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer text-mist hover:text-dusty transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>

      {/* Popular searches (when nothing searched yet) */}
      {!searched && !loading && popularSearches.length > 0 && (
        <div className="flex items-center justify-center gap-2 flex-wrap mb-8">
          <span className="font-body text-[11px] text-dusty mr-1">Popular:</span>
          {popularSearches.map((term) => (
            <button
              key={term}
              onClick={() => setQuery(term)}
              className="font-body text-[11px] font-semibold text-orchid bg-orchid/8 border border-orchid/15 rounded-full px-3 py-1.5 cursor-pointer hover:bg-orchid/15 transition-colors"
            >
              {term}
            </button>
          ))}
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="py-16 text-center">
          <div className="w-8 h-8 mx-auto mb-4 border-2 border-cloud border-t-orchid rounded-full animate-spin" />
          <p className="font-body text-[14px] text-dusty">Searching...</p>
        </div>
      )}

      {/* Result count */}
      {!loading && searched && results.length > 0 && (
        <div className="flex items-center justify-between gap-4 mb-4">
          <span className="font-body text-[13px] text-dusty">
            {results.length} {results.length === 1 ? "result" : "results"} for &ldquo;{query}&rdquo;
          </span>
        </div>
      )}

      {/* Results grid */}
      {!loading && results.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 lg:gap-5">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} variant="grid" r2Url={r2Url} />
          ))}
        </div>
      )}

      {/* No results */}
      {!loading && searched && results.length === 0 && (
        <div className="py-20 max-md:py-12 text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[linear-gradient(135deg,#FDE8F0,#F5D6E8)] flex items-center justify-center">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#9B4D82" strokeWidth="1.5" strokeLinecap="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
              <line x1="8" y1="11" x2="14" y2="11" />
            </svg>
          </div>
          <h3 className="font-heading text-[22px] font-semibold text-deep-plum mb-2">No results found</h3>
          <p className="font-body text-[14px] text-dusty mb-6 max-w-90 mx-auto leading-relaxed">
            We couldn&apos;t find any products matching &ldquo;{query}&rdquo;. Try a different search term.
          </p>
          <div className="flex gap-3 justify-center flex-wrap">
            <button
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="font-body text-[13px] font-semibold text-plum bg-transparent border-[1.5px] border-plum rounded-lg px-5 py-2.5 cursor-pointer hover:bg-plum/5 transition-colors"
            >
              Clear Search
            </button>
            <a
              href="/products"
              className="font-body text-[13px] font-bold text-white bg-[linear-gradient(135deg,#5C2D5E,#7A3B6A)] rounded-lg px-5 py-2.5 no-underline shadow-[0_4px_16px_rgba(92,45,94,0.15)]"
            >
              Browse All Products
            </a>
          </div>

          {/* Suggestions */}
          {popularSearches.length > 0 && (
            <div className="mt-10 pt-8 border-t border-cloud max-w-100 mx-auto">
              <span className="font-body text-[11px] font-bold text-dusty tracking-[1px] uppercase block mb-4">Try searching for</span>
              <div className="flex flex-wrap gap-2 justify-center">
                {popularSearches.map((term) => (
                  <button
                    key={term}
                    onClick={() => setQuery(term)}
                    className="font-body text-[12px] font-semibold text-orchid bg-orchid/8 border border-orchid/15 rounded-full px-4 py-2 cursor-pointer hover:bg-orchid/15 transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
