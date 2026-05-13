import { useState, useEffect, useCallback, useRef } from "react";
import { addToCart } from "@kartmint/storefront-kit";

interface ReelVariant {
  id: number;
  name: string;
  price: number;
  mrp: number | null;
}

interface ReelData {
  videoKey: string;
  previewKey: string;
  title: string | null;
  productId: number;
  productName: string;
  productAltName: string | null;
  productShortName: string | null;
  productSlug: string;
  productShortDesc: string | null;
  categoryName: string;
  baseUnit: string;
  price: number;
  mrp: number | null;
  variantId: number;
  allVariants: ReelVariant[];
  imageKey: string | null;
  imageAlt: string | null;
}

function fmt(paise: number) {
  return `\u20B9${(paise / 100).toLocaleString("en-IN")}`;
}

interface Props {
  r2Url: string;
}

export default function VideoReelModal({ r2Url }: Props) {
  const [reels, setReels] = useState<ReelData[]>([]);
  const [current, setCurrent] = useState(-1);
  const [isDesktop, setIsDesktop] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const imgUrl = (key: string | null) => (key ? `${r2Url}/${key}` : "");

  const touchStartY = useRef<number | null>(null);
  const videoWrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const animating = useRef(false);
  const enterDir = useRef(0);

  const isOpen = current >= 0 && reels.length > 0;
  const reel = isOpen ? reels[current] : null;

  // Detect desktop
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    setIsDesktop(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Listen for open events from Astro script
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      setReels(detail.reels);
      setCurrent(detail.index);
      document.body.style.overflow = "hidden";
    };
    window.addEventListener("open-reel-modal", handler);
    return () => window.removeEventListener("open-reel-modal", handler);
  }, []);

  const close = useCallback(() => {
    setCurrent(-1);
    document.body.style.overflow = "";
  }, []);

  const next = useCallback(() => {
    setCurrent((prev) => (prev < reels.length - 1 ? prev + 1 : prev));
    setAddedFeedback(false);
  }, [reels.length]);

  const prev = useCallback(() => {
    setCurrent((prev) => (prev > 0 ? prev - 1 : prev));
    setAddedFeedback(false);
  }, []);

  const handleAddToCart = useCallback((reel: ReelData) => {
    const variants = reel.allVariants;
    if (!variants || variants.length === 0) return;

    if (variants.length === 1) {
      // Single variant — add directly
      const v = variants[0];
      const oosSet = (window as any).__oosVariants__ as Set<number> | undefined;
      if (oosSet?.has(v.id)) return;

      addToCart({
        productId: reel.productId,
        variantId: v.id,
        name: reel.productName,
        variantName: v.name,
        slug: reel.productSlug,
        price: v.price,
        quantity: 1,
        image: reel.imageKey || "",
        baseUnit: reel.baseUnit,
      });
      document.dispatchEvent(new CustomEvent("cart-updated"));
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 1200);
    } else {
      // Multi-variant — open QuickAddModal
      window.dispatchEvent(new CustomEvent("open-quick-add", {
        detail: {
          productId: reel.productId,
          name: reel.productName,
          altName: reel.productAltName,
          slug: reel.productSlug,
          image: reel.imageKey,
          baseUnit: reel.baseUnit,
          variants: variants,
        },
      }));
    }
  }, []);

  // Keyboard nav
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight" || e.key === "ArrowDown") next();
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") prev();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, close, next, prev]);

  // Mobile swipe handlers
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    const el = videoWrapRef.current;
    if (el) el.style.transition = "none";
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (touchStartY.current === null) return;
    const el = videoWrapRef.current;
    if (!el) return;
    const diff = (touchStartY.current - e.touches[0].clientY) * 0.4;
    const scale = 1 - Math.min(Math.abs(diff) * 0.0004, 0.05);
    const radius = Math.min(Math.abs(diff) * 0.3, 16);
    el.style.transform = `translateY(${-diff}px) scale(${scale})`;
    el.style.borderRadius = `${radius}px`;
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (touchStartY.current === null) return;
      const el = videoWrapRef.current;
      const diff = touchStartY.current - e.changedTouches[0].clientY;
      const dir = diff > 0 ? 1 : -1;
      const canNav = dir > 0 ? current < reels.length - 1 : current > 0;

      if (Math.abs(diff) > 60 && canNav && el) {
        animating.current = true;
        enterDir.current = dir;
        el.style.transition = "transform .25s ease-in, border-radius .25s ease-in";
        el.style.transform = `translateY(${dir > 0 ? "-110%" : "110%"})`;
        el.style.borderRadius = "16px";
        setTimeout(() => {
          if (dir > 0) next();
          else prev();
        }, 250);
      } else if (el) {
        el.style.transition = "transform .25s ease-out, border-radius .25s ease-out";
        el.style.transform = "";
        el.style.borderRadius = "0";
      }
      touchStartY.current = null;
    },
    [next, prev, current, reels.length]
  );

  // Keep the same <video> element across reels so iOS preserves
  // user-activation and continues to honor autoplay-with-audio.
  // Swap src manually instead of letting React remount via `key`.
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !reel) return;
    const src = `${r2Url}/${reel.videoKey}`;
    if (v.src !== src) {
      v.src = src;
      v.load();
    }
    v.play().catch(() => {});
  }, [current, reel, r2Url, isDesktop]);

  // Slide-in animation when reel changes via swipe
  useEffect(() => {
    if (!animating.current || !videoWrapRef.current) return;
    const el = videoWrapRef.current;
    const dir = enterDir.current;
    el.style.transition = "none";
    el.style.transform = `translateY(${dir > 0 ? "110%" : "-110%"})`;
    el.style.borderRadius = "16px";
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.style.transition = "transform .3s ease-out, border-radius .3s ease-out";
        el.style.transform = "";
        el.style.borderRadius = "0";
        animating.current = false;
        enterDir.current = 0;
      });
    });
  }, [current]);

  if (!isOpen || !reel) return null;

  const hasPrev = current > 0;
  const hasNext = current < reels.length - 1;
  const discount = reel.mrp ? Math.round((1 - reel.price / reel.mrp) * 100) : 0;
  const displayName = reel.productAltName || reel.productShortName || reel.productName;

  // Desktop modal
  if (isDesktop) {
    return (
      <div
        onClick={close}
        className="fixed inset-0 z-[9999] bg-[#1A0E18]/70 backdrop-blur-[6px] flex items-center justify-center"
        style={{ animation: "fadeIn .2s ease-out" }}
      >
        {/* Prev arrow */}
        {hasPrev && (
          <button
            onClick={(e) => { e.stopPropagation(); prev(); }}
            className="absolute left-[max(20px,calc(50%-520px))] top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-white/90 shadow-[0_4px_20px_rgba(0,0,0,.3)] flex items-center justify-center cursor-pointer border-none hover:bg-white transition-colors z-10 active:scale-95"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3D1F3A" strokeWidth="2.5" strokeLinecap="round"><polyline points="15 18 9 12 15 6" /></svg>
          </button>
        )}

        {/* Next arrow */}
        {hasNext && (
          <button
            onClick={(e) => { e.stopPropagation(); next(); }}
            className="absolute right-[max(20px,calc(50%-520px))] top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-white/90 shadow-[0_4px_20px_rgba(0,0,0,.3)] flex items-center justify-center cursor-pointer border-none hover:bg-white transition-colors z-10 active:scale-95"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3D1F3A" strokeWidth="2.5" strokeLinecap="round"><polyline points="9 18 15 12 9 6" /></svg>
          </button>
        )}

        {/* Modal card */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative flex bg-[#1A0E18] rounded-3xl overflow-hidden shadow-2xl"
          style={{ height: "min(88vh, 720px)" }}
        >
          {/* Left — video */}
          <div className="h-full aspect-[9/16] bg-black relative shrink-0">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
              onEnded={(e) => { const v = e.currentTarget; v.currentTime = 0; v.play().catch(() => {}); }}
            />
            <div className="absolute top-4 left-4 bg-black/40 backdrop-blur-sm rounded-full py-1 px-3">
              <span className="font-body text-[11px] font-bold text-white/80">{current + 1} / {reels.length}</span>
            </div>
          </div>

          {/* Right — product info */}
          <div className="w-[340px] shrink-0 flex flex-col p-7 overflow-y-auto relative">
            {/* Close */}
            <button
              onClick={close}
              className="self-end mb-4 w-8 h-8 rounded-full bg-white/[.08] flex items-center justify-center cursor-pointer border-none hover:bg-white/15 transition-colors shrink-0"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
            </button>

            {/* Product info — links to product page */}
            <a href={`/products/${reel.productSlug}`} className="no-underline block group/link cursor-pointer">
              {reel.imageKey && (
                <div className="w-full aspect-[4/3] rounded-xl overflow-hidden mb-5 bg-[linear-gradient(135deg,#FDE8F0,#F5D6E8)] shrink-0">
                  <img
                    src={imgUrl(reel.imageKey)}
                    alt={reel.imageAlt || reel.productName}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover/link:scale-105"
                  />
                </div>
              )}
              <span className="font-body text-[10px] font-bold tracking-[1.5px] uppercase text-[#C77DBA]/70 mb-0.5 block">{reel.categoryName}</span>
              <span className="font-hindi text-[20px] font-semibold text-[#F5D6E8] block leading-snug">{displayName}</span>
              <span className="font-body text-[14px] text-[rgba(220,205,215,.6)] block mb-1">{reel.productName}</span>
              {reel.productShortDesc && (
                <span className="font-body text-[11px] text-[rgba(220,205,215,.4)] block mb-4 leading-relaxed">{reel.productShortDesc}</span>
              )}
            </a>

            {/* Price */}
            <div className="flex items-center gap-2 mb-5">
              <span className="font-body text-[26px] font-bold text-[#FFF5F0]">{fmt(reel.price)}</span>
              {reel.mrp && reel.mrp > reel.price && (
                <>
                  <span className="font-body text-[14px] text-[#8B7A85] line-through">{fmt(reel.mrp)}</span>
                  <span className="font-body text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-md">{discount}% off</span>
                </>
              )}
            </div>

            {/* Add to Cart CTA */}
            <div className="mt-auto">
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); handleAddToCart(reel); }}
                className="w-full py-3 rounded-xl border-none cursor-pointer text-white font-body text-[13px] font-bold tracking-[.3px] flex items-center justify-center gap-2 transition-all duration-200"
                style={{
                  background: addedFeedback ? "#4A7A5C" : "linear-gradient(135deg, #5C2D5E, #7A3B6A)",
                  boxShadow: addedFeedback ? "none" : "0 4px 16px rgba(92,45,94,.4)",
                }}
              >
                {addedFeedback ? (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                    Added!
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>
                    Add to Cart — {fmt(reel.price)}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Mobile fullscreen
  return (
    <div
      className="fixed inset-0 z-[9999] bg-black"
      style={{ animation: "fadeIn .2s ease-out" }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Current video — moves with drag */}
      <div ref={videoWrapRef} className="absolute inset-0 z-10 overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className="w-full h-full object-cover"
          onEnded={(e) => { const v = e.currentTarget; v.currentTime = 0; v.play().catch(() => {}); }}
        />

        {/* Progress bars */}
        <div className="absolute top-0 left-0 right-0 z-20 flex gap-1 px-3 pt-[max(10px,env(safe-area-inset-top))] bg-[linear-gradient(to_bottom,rgba(0,0,0,.45)_0%,rgba(0,0,0,.15)_70%,transparent_100%)] pb-6">
          {reels.map((_, i) => (
            <div
              key={i}
              className={`flex-1 h-[3px] rounded-full transition-colors duration-300 ${
                i === current ? "bg-white" : i < current ? "bg-white/60" : "bg-white/20"
              }`}
            />
          ))}
        </div>

        {/* Top bar — counter + close */}
        <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4 pt-[max(20px,calc(env(safe-area-inset-top)+14px))]">
          <div className="bg-black/50 backdrop-blur-sm rounded-full py-1 px-3">
            <span className="font-body text-[11px] font-bold text-white/90">{current + 1} / {reels.length}</span>
          </div>
          <button
            onClick={close}
            className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center cursor-pointer border-none"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
        </div>

        {/* Bottom product info + CTA */}
        <div className="absolute bottom-0 left-0 right-0 bg-[linear-gradient(to_top,rgba(0,0,0,.95)_0%,rgba(0,0,0,.6)_55%,transparent_100%)] px-5 pb-[max(24px,calc(env(safe-area-inset-bottom)+8px))] pt-20 z-10">
          <a href={`/products/${reel.productSlug}`} className="flex items-center gap-3 mb-3 no-underline cursor-pointer">
            {reel.imageKey && (
              <img
                src={imgUrl(reel.imageKey)}
                alt={reel.imageAlt || reel.productName}
                className="w-12 h-12 rounded-xl object-cover border border-white/15 shrink-0"
              />
            )}
            <div className="min-w-0">
              <span className="font-hindi text-[16px] font-semibold text-white block leading-snug">{displayName}</span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="font-body text-[17px] font-bold text-white">{fmt(reel.price)}</span>
                {reel.mrp && reel.mrp > reel.price && (
                  <>
                    <span className="font-body text-[11px] text-white/40 line-through">{fmt(reel.mrp)}</span>
                    <span className="font-body text-[10px] font-bold text-emerald-400 bg-emerald-400/15 px-1.5 py-0.5 rounded">{discount}% off</span>
                  </>
                )}
              </div>
            </div>
            <svg className="w-4 h-4 text-white/40 shrink-0 ml-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="9 18 15 12 9 6" /></svg>
          </a>

          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); handleAddToCart(reel); }}
            className="w-full py-3 rounded-xl border-none cursor-pointer text-white font-body text-[14px] font-bold tracking-[.3px] flex items-center justify-center gap-2 active:scale-[0.97] transition-all duration-200"
            style={{
              background: addedFeedback ? "#4A7A5C" : "linear-gradient(135deg, #8B2FC9, #A855F7)",
              boxShadow: addedFeedback ? "none" : "0 4px 20px rgba(139,47,201,.4)",
            }}
          >
            {addedFeedback ? (
              <>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                Added!
              </>
            ) : (
              <>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>
                Add to Cart — {fmt(reel.price)}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
