import { useState, useEffect, useRef } from "react";
import { prefixSearch } from "@kartmint/storefront-kit";
import ProductCardReact, { type ProductCardProduct } from "../components/ProductCardReact";

interface Props {
  apiBase: string;
  r2Url: string;
  popularSearches?: string[];
}

const BG_CYCLE = ["cream", "forest", "terra", "saffron"] as const;
const CHIP_CYCLE = ["saffron", "forest", "terracotta", "berry", "ink"] as const;

export default function SearchResults({ apiBase, r2Url, popularSearches = [] }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ProductCardProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q") || "";
    if (q) setQuery(q);
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setSearched(false);
      const url = new URL(window.location.href);
      url.searchParams.delete("q");
      history.replaceState(null, "", url.toString());
      return;
    }

    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await prefixSearch(trimmed, 24, apiBase);
        setResults(data as unknown as ProductCardProduct[]);
        setSearched(true);
      } catch {
        setResults([]);
        setSearched(true);
      } finally {
        setLoading(false);
      }
      const url = new URL(window.location.href);
      url.searchParams.set("q", trimmed);
      history.replaceState(null, "", url.toString());
    }, 600);

    return () => clearTimeout(t);
  }, [query, apiBase]);

  const trimmed = query.trim();

  return (
    <div className="scout__panel">
      <div className="scout__bar">
        <svg
          className="scout__bar-icon"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7.5" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="A name, a region, a season…"
          className="scout__bar-input"
          aria-label="Search the larder"
          autoComplete="off"
          spellCheck={false}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="scout__bar-clear"
            aria-label="Clear search"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>

      {!searched && !loading && popularSearches.length > 0 && (
        <div className="scout__trails">
          <span className="scout__trails-label">— Try a trail</span>
          <div className="scout__trails-list">
            {popularSearches.map((term, i) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className={`tag tag--${CHIP_CYCLE[i % CHIP_CYCLE.length]} scout__chip`}
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading && (
        <div className="scout__loading" role="status" aria-live="polite">
          <span className="scout__spinner" aria-hidden="true" />
          <span>Combing the shelves…</span>
        </div>
      )}

      {!loading && searched && results.length > 0 && (
        <div className="scout__meta">
          <span>
            <em className="scout__meta-num">{results.length}</em>{" "}
            {results.length === 1 ? "find" : "finds"} for <em>“{trimmed}”</em>
          </span>
          <span className="scout__meta-rule" />
          <span>Sorted — <em>best match first</em></span>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="h-grid scout__grid">
          {results.map((p, i) => (
            <ProductCardReact
              key={p.id}
              product={p}
              r2Url={r2Url}
              bgVariant={BG_CYCLE[i % BG_CYCLE.length]}
            />
          ))}
        </div>
      )}

      {!loading && searched && results.length === 0 && (
        <div className="scout__empty">
          <div className="scout__empty-stamp" aria-hidden="true">
            <em>nil</em>
            <span>no trail</span>
          </div>
          <p className="scout__empty-quote">
            Couldn't find <em>“{trimmed}”</em>.
          </p>
          <p className="scout__empty-sub">— Try a closer word, or browse the larder —</p>
          <div className="scout__empty-actions">
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="btn btn--outline"
            >
              Clear &amp; try again
            </button>
            <a href="/products" className="btn btn--primary">
              Browse the larder
              <svg className="arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </a>
          </div>

          {popularSearches.length > 0 && (
            <div className="scout__empty-trails">
              <span className="scout__trails-label">— Or follow a trail</span>
              <div className="scout__trails-list">
                {popularSearches.map((term, i) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className={`tag tag--${CHIP_CYCLE[i % CHIP_CYCLE.length]} scout__chip`}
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
