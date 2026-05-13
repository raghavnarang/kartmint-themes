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

interface Props {
  r2Url: string;
}

function fmt(paise: number): string {
  return `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;
}
function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export default function VideoReelModal({ r2Url }: Props) {
  const [reels, setReels] = useState<ReelData[]>([]);
  const [current, setCurrent] = useState(-1);
  const [isMobile, setIsMobile] = useState(false);
  const [added, setAdded] = useState(false);
  const [muted, setMuted] = useState(true);
  const [entered, setEntered] = useState(false);
  const [closing, setClosing] = useState(false);

  const touchStartY = useRef<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const animating = useRef(false);
  const enterDir = useRef(0);

  const isOpen = current >= 0 && reels.length > 0;
  const reel = isOpen ? reels[current] : null;

  const imgUrl = (key: string | null) => (key ? `${r2Url}/${key}` : "");

  // viewport detect
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 720px)");
    const set = () => setIsMobile(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  // listen for open event
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (!detail || !Array.isArray(detail.reels) || detail.reels.length === 0) return;
      setReels(detail.reels);
      setCurrent(detail.index ?? 0);
      setAdded(false);
      setMuted(true);
      setClosing(false);
      setEntered(false);
      document.body.style.overflow = "hidden";
    };
    window.addEventListener("open-reel-modal", handler);
    return () => window.removeEventListener("open-reel-modal", handler);
  }, []);

  // two-phase mount → entered animation
  useEffect(() => {
    if (!isOpen || entered || closing) return;
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setEntered(true));
    });
    return () => cancelAnimationFrame(id);
  }, [isOpen, entered, closing]);

  const close = useCallback(() => {
    setClosing(true);
    setEntered(false);
    setTimeout(() => {
      setCurrent(-1);
      setReels([]);
      setClosing(false);
      document.body.style.overflow = "";
    }, 280);
  }, []);

  const next = useCallback(() => {
    setCurrent((p) => (p < reels.length - 1 ? p + 1 : p));
    setAdded(false);
  }, [reels.length]);

  const prev = useCallback(() => {
    setCurrent((p) => (p > 0 ? p - 1 : p));
    setAdded(false);
  }, []);

  // keyboard
  useEffect(() => {
    if (!isOpen) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight" || e.key === "ArrowDown") next();
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") prev();
      else if (e.key === " ") {
        e.preventDefault();
        const v = videoRef.current;
        if (!v) return;
        if (v.paused) v.play().catch(() => {});
        else v.pause();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [isOpen, close, next, prev]);

  // swap src on reel change — keeps user-activation alive on iOS
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !reel) return;
    const src = `${r2Url}/${reel.videoKey}`;
    if (v.src !== src) {
      v.src = src;
      v.load();
    }
    v.muted = muted;
    v.play().catch(() => {});
  }, [current, reel, r2Url, muted]);

  // slide-in animation after swipe nav
  useEffect(() => {
    if (!animating.current || !wrapRef.current) return;
    const el = wrapRef.current;
    const dir = enterDir.current;
    el.style.transition = "none";
    el.style.transform = `translateY(${dir > 0 ? "108%" : "-108%"})`;
    el.style.borderRadius = "16px";
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.style.transition = "transform .32s var(--ease, cubic-bezier(0.22,1,0.36,1)), border-radius .32s var(--ease, cubic-bezier(0.22,1,0.36,1))";
        el.style.transform = "";
        el.style.borderRadius = "0";
        animating.current = false;
        enterDir.current = 0;
      });
    });
  }, [current]);

  // mobile swipe
  const onTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    touchStartX.current = e.touches[0].clientX;
    const el = wrapRef.current;
    if (el) el.style.transition = "none";
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (touchStartY.current === null) return;
    const el = wrapRef.current;
    if (!el) return;
    const dy = (touchStartY.current - e.touches[0].clientY) * 0.42;
    const scale = 1 - Math.min(Math.abs(dy) * 0.0004, 0.05);
    const radius = Math.min(Math.abs(dy) * 0.3, 18);
    el.style.transform = `translateY(${-dy}px) scale(${scale})`;
    el.style.borderRadius = `${radius}px`;
  }, []);

  const onTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (touchStartY.current === null) return;
      const el = wrapRef.current;
      const dy = touchStartY.current - e.changedTouches[0].clientY;
      const dx = (touchStartX.current ?? 0) - e.changedTouches[0].clientX;
      const dir = dy > 0 ? 1 : -1;
      const isVertical = Math.abs(dy) > Math.abs(dx);
      const canNav = dir > 0 ? current < reels.length - 1 : current > 0;

      if (isVertical && Math.abs(dy) > 60 && canNav && el) {
        animating.current = true;
        enterDir.current = dir;
        el.style.transition = "transform .26s ease-in, border-radius .26s ease-in";
        el.style.transform = `translateY(${dir > 0 ? "-108%" : "108%"})`;
        el.style.borderRadius = "16px";
        setTimeout(() => {
          if (dir > 0) next();
          else prev();
        }, 240);
      } else if (el) {
        el.style.transition = "transform .26s var(--ease, cubic-bezier(0.22,1,0.36,1)), border-radius .26s var(--ease, cubic-bezier(0.22,1,0.36,1))";
        el.style.transform = "";
        el.style.borderRadius = "0";
      }
      touchStartY.current = null;
      touchStartX.current = null;
    },
    [next, prev, current, reels.length]
  );

  const handleAdd = useCallback(() => {
    if (!reel) return;
    const variants = reel.allVariants;
    if (!variants || variants.length === 0) return;

    if (variants.length > 1) {
      window.dispatchEvent(
        new CustomEvent("open-quick-add", {
          detail: {
            productId: reel.productId,
            name: reel.productName,
            altName: null,
            slug: reel.productSlug,
            image: reel.imageKey,
            baseUnit: reel.baseUnit,
            category: reel.categoryName,
            variants,
          },
        })
      );
      close();
      return;
    }

    const v = variants[0];
    const oosSet = (window as unknown as { __oosVariants__?: Set<number> }).__oosVariants__;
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
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      close();
      setTimeout(() => window.dispatchEvent(new CustomEvent("open-cart-drawer")), 280);
    }, 900);
  }, [reel, close]);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m;
      const v = videoRef.current;
      if (v) {
        v.muted = next;
        if (!next) v.play().catch(() => {});
      }
      return next;
    });
  }, []);

  if (!isOpen || !reel) return null;

  const stateClass = closing ? "rm--closing" : entered ? "rm--open" : "rm--entering";
  const hasPrev = current > 0;
  const hasNext = current < reels.length - 1;
  const displayName = reel.productShortName || reel.productName;
  const discount = reel.mrp && reel.mrp > reel.price ? Math.round((1 - reel.price / reel.mrp) * 100) : 0;
  const productHref = `/products/${reel.productSlug}`;
  const totalReels = reels.length;

  // ────────── Mobile fullscreen (TikTok-native) ──────────
  if (isMobile) {
    return (
      <div
        className={`rm rm--mobile ${stateClass}`}
        role="dialog"
        aria-modal="true"
        aria-label={`Reel ${current + 1} of ${totalReels}`}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div ref={wrapRef} className="rm__stage">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="rm__video"
            onEnded={(e) => {
              const v = e.currentTarget;
              v.currentTime = 0;
              v.play().catch(() => {});
            }}
            onClick={() => {
              const v = videoRef.current;
              if (!v) return;
              if (v.paused) v.play().catch(() => {});
              else v.pause();
            }}
          />

          <div className="rm__progress" aria-hidden="true">
            {reels.map((_, i) => (
              <span
                key={i}
                className={`rm__progress-dash${
                  i === current ? " is-current" : i < current ? " is-past" : ""
                }`}
              />
            ))}
          </div>

          <div className="rm__topbar">
            <span className="rm__counter">
              <em>{pad2(current + 1)}</em>
              <span className="rm__counter-rule" />
              <span>{pad2(totalReels)}</span>
            </span>

            <div className="rm__topbar-right">
              <button
                type="button"
                className="rm__icon-btn"
                onClick={toggleMute}
                aria-label={muted ? "Mute" : "Unmute"}
              >
                {muted ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <line x1="23" y1="9" x2="17" y2="15" />
                    <line x1="17" y1="9" x2="23" y2="15" />
                  </svg>
                )}
              </button>
              <button
                type="button"
                className="rm__icon-btn"
                onClick={close}
                aria-label="Close"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>

          <span className="rm__swipe-hint" aria-hidden="true">
            Swipe ↑ for next
          </span>

          <div className="rm__sheet">
            <a href={productHref} className="rm__product" onClick={(e) => e.stopPropagation()}>
              {reel.imageKey && (
                <span className="rm__product-thumb">
                  <img
                    src={imgUrl(reel.imageKey)}
                    alt={reel.imageAlt || reel.productName}
                    loading="eager"
                  />
                </span>
              )}
              <span className="rm__product-body">
                <span className="rm__product-cat">— {reel.categoryName}</span>
                <span className="rm__product-name">{displayName}</span>
                <span className="rm__product-priceline">
                  <span className="rm__product-price">{fmt(reel.price)}</span>
                  {reel.mrp && reel.mrp > reel.price && (
                    <>
                      <span className="rm__product-mrp">{fmt(reel.mrp)}</span>
                      <span className="rm__product-discount">{discount}% off</span>
                    </>
                  )}
                </span>
              </span>
              <svg className="rm__product-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </a>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleAdd();
              }}
              className={`rm__cta${added ? " rm__cta--added" : ""}`}
            >
              {added ? (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>In your basket</span>
                </>
              ) : (
                <>
                  <span>Add to basket</span>
                  <span className="rm__cta-rule" aria-hidden="true" />
                  <span className="rm__cta-total">{fmt(reel.price)}</span>
                  <svg className="rm__cta-arrow" width="18" height="12" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="1" y1="7" x2="20" y2="7" />
                    <polyline points="14 1 20 7 14 13" />
                  </svg>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ────────── Desktop modal ──────────
  return (
    <div
      className={`rm rm--desktop ${stateClass}`}
      role="dialog"
      aria-modal="true"
      aria-label={`Reel ${current + 1} of ${totalReels}`}
      onClick={close}
    >
      <div className="rm__scrim" aria-hidden="true" />

      {hasPrev && (
        <button
          type="button"
          className="rm__nav rm__nav--prev"
          onClick={(e) => {
            e.stopPropagation();
            prev();
          }}
          aria-label="Previous reel"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
      )}
      {hasNext && (
        <button
          type="button"
          className="rm__nav rm__nav--next"
          onClick={(e) => {
            e.stopPropagation();
            next();
          }}
          aria-label="Next reel"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      )}

      <div className="rm__card" onClick={(e) => e.stopPropagation()}>
        <div className="rm__player">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="rm__video"
            onEnded={(e) => {
              const v = e.currentTarget;
              v.currentTime = 0;
              v.play().catch(() => {});
            }}
            onClick={() => {
              const v = videoRef.current;
              if (!v) return;
              if (v.paused) v.play().catch(() => {});
              else v.pause();
            }}
          />
          <span className="rm__player-counter" aria-hidden="true">
            <em>{pad2(current + 1)}</em>
            <span className="rm__counter-rule" />
            <span>{pad2(totalReels)}</span>
          </span>
          <button
            type="button"
            className="rm__player-mute"
            onClick={toggleMute}
            aria-label={muted ? "Mute" : "Unmute"}
          >
            {muted ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            )}
          </button>
        </div>

        <aside className="rm__panel">
          <header className="rm__panel-head">
            <span className="t-eyebrow rm__panel-eyebrow">— Reel N°{pad2(current + 1)}</span>
            <button type="button" className="rm__panel-close" onClick={close} aria-label="Close">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </header>

          <div className="rm__panel-mid">
            <a href={productHref} className="rm__panel-product">
              {reel.imageKey && (
                <span className="rm__panel-thumb">
                  <img
                    src={imgUrl(reel.imageKey)}
                    alt={reel.imageAlt || reel.productName}
                    loading="eager"
                  />
                </span>
              )}
              <span className="rm__panel-body">
                <span className="rm__panel-cat">{reel.categoryName}</span>
                <span className="rm__panel-name">{displayName}</span>
                {reel.productShortDesc && (
                  <span className="rm__panel-desc">{reel.productShortDesc}</span>
                )}
              </span>
            </a>

            <div className="rm__panel-priceline">
              <span className="rm__panel-price">{fmt(reel.price)}</span>
              {reel.mrp && reel.mrp > reel.price && (
                <>
                  <span className="rm__panel-mrp">{fmt(reel.mrp)}</span>
                  <span className="rm__panel-discount">{discount}% off</span>
                </>
              )}
            </div>
          </div>

          <div className="rm__panel-foot">
            <button
              type="button"
              onClick={handleAdd}
              className={`rm__cta${added ? " rm__cta--added" : ""}`}
            >
              {added ? (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>In your basket</span>
                </>
              ) : (
                <>
                  <span>{reel.allVariants.length > 1 ? "Choose size" : "Add to basket"}</span>
                  <span className="rm__cta-rule" aria-hidden="true" />
                  <span className="rm__cta-total">{fmt(reel.price)}</span>
                  <svg className="rm__cta-arrow" width="18" height="12" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="1" y1="7" x2="20" y2="7" />
                    <polyline points="14 1 20 7 14 13" />
                  </svg>
                </>
              )}
            </button>
            <a href={productHref} className="rm__panel-link">
              Open the full entry →
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
