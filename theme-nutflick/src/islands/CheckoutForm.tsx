import { useState, useEffect } from "react";
import {
  getCart,
  getCartTotal,
  clearCart,
  initCheckout,
  verifyPayment,
  validateCoupon,
  checkShipping,
  formatPrice,
  ApiError,
  INDIAN_STATE_NAMES,
} from "@kartmint/storefront-kit";
import type { Cart, ShippingCheckResult } from "@kartmint/storefront-kit";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: () => void) => void;
    };
  }
}

const RAZORPAY_SDK_URL = "https://checkout.razorpay.com/v1/checkout.js";

function loadRazorpaySdk(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.Razorpay) return Promise.resolve();
  const existing = document.querySelector<HTMLScriptElement>(`script[src="${RAZORPAY_SDK_URL}"]`);
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Razorpay SDK failed to load")), { once: true });
    });
  }
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = RAZORPAY_SDK_URL;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Razorpay SDK failed to load"));
    document.head.appendChild(s);
  });
}

interface Props {
  apiBase: string;
  razorpayKeyId: string;
  r2Url: string;
  storeName?: string;
  codEnabled?: boolean;
  razorpayEnabled?: boolean;
}

type Step = "form" | "processing";

const pad2 = (n: number) => (n < 10 ? `0${n}` : String(n));

export default function CheckoutForm({
  apiBase,
  razorpayKeyId,
  r2Url,
  storeName = "Nutflick",
  codEnabled = true,
  razorpayEnabled = true,
}: Props) {
  const [cart, setCart] = useState<Cart>({ items: [], updatedAt: 0 });
  const [ready, setReady] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">(
    razorpayEnabled ? "razorpay" : "cod",
  );

  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  const [shipping, setShipping] = useState<ShippingCheckResult | null>(null);
  const [shippingLoading, setShippingLoading] = useState(false);
  const [shippingError, setShippingError] = useState("");

  const [step, setStep] = useState<Step>("form");
  const [error, setError] = useState("");

  const subtotal = getCartTotal(cart);
  const effectiveDiscount = Math.min(discount, subtotal);
  const shippingCost = shipping?.shippingCost ?? 0;
  const total = subtotal - effectiveDiscount + shippingCost;

  /* ── Cart sync ── */
  useEffect(() => {
    const sync = () => setCart(getCart());
    sync();
    setReady(true);
    document.addEventListener("cart-updated", sync);
    return () => document.removeEventListener("cart-updated", sync);
  }, []);

  /* ── Buy-again prefill ── */
  useEffect(() => {
    let cancelled = false;
    const token = localStorage.getItem("kartmint_buy_again_token");
    if (!token) return;
    fetch(`${apiBase}/api/buy-again/prefill?token=${encodeURIComponent(token)}`, { credentials: "include" })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((d: { customerName?: string; customerPhone?: string; customerEmail?: string; addressLine?: string; city?: string; state?: string; pincode?: string }) => {
        if (cancelled) return;
        if (d.customerName) setName(d.customerName);
        if (d.customerPhone) setPhone(d.customerPhone);
        if (d.customerEmail) setEmail(d.customerEmail);
        if (d.addressLine) setAddressLine(d.addressLine);
        if (d.city) setCity(d.city);
        if (d.state) setState(d.state);
        if (d.pincode) setPincode(d.pincode);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [apiBase]);

  /* ── Shipping check (debounced) ── */
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  useEffect(() => {
    if (!/^[0-9]{6}$/.test(pincode) || !validEmail) {
      setShipping(null);
      setShippingError("");
      return;
    }
    let cancelled = false;
    const t = setTimeout(() => {
      setShippingLoading(true);
      setShippingError("");
      checkShipping(
        {
          pincode,
          items: cart.items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
          couponCode: appliedCoupon || undefined,
          customerEmail: email.trim(),
        },
        apiBase,
      )
        .then((res) => {
          if (cancelled) return;
          if (!res.serviceable) {
            setShippingError("Delivery not available to this pincode");
            setShipping(null);
          } else {
            setShipping(res);
          }
        })
        .catch((err) => {
          if (cancelled) return;
          setShippingError(err instanceof Error ? err.message : "Shipping check failed");
          setShipping(null);
        })
        .finally(() => { if (!cancelled) setShippingLoading(false); });
    }, 500);
    return () => { cancelled = true; clearTimeout(t); };
  }, [pincode, apiBase, appliedCoupon, validEmail, email]);

  /* ── Loading / Empty ── */
  if (!ready) {
    return (
      <div className="ck-state">
        <span className="ck-state__spinner" aria-hidden="true" />
        <p className="t-mono" style={{ letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--ink-500)" }}>
          — Settling in
        </p>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="ck-state">
        <div className="ck-state__mark" aria-hidden="true">
          <span>—</span>
          <em>Empty basket.</em>
          <span>—</span>
        </div>
        <p className="t-lead ck-state__lead">
          The harvest awaits. Wander back to the almanac and pick a jar of saffron, a tin of figs, a box of dates.
        </p>
        <a href="/products" className="btn btn--outline">
          Browse the harvest
          <svg className="arrow" width="18" height="14" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <line x1="1" y1="7" x2="20" y2="7" />
            <polyline points="14 1 20 7 14 13" />
          </svg>
        </a>
      </div>
    );
  }

  /* ── Coupon ── */
  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError("");
    try {
      const res = await validateCoupon(couponCode.trim(), subtotal, email, apiBase);
      setDiscount(res.discountAmount);
      setAppliedCoupon(res.couponCode);
    } catch (err) {
      let msg = "Invalid coupon";
      if (err instanceof ApiError) {
        const fe = err.details?.fieldErrors as Record<string, string[]> | undefined;
        if (fe) msg = Object.values(fe).flat()[0] ?? err.message;
        else msg = err.message;
      } else if (err instanceof Error) msg = err.message;
      setCouponError(msg);
      setDiscount(0);
      setAppliedCoupon(null);
    } finally {
      setCouponLoading(false);
    }
  };

  const removeCoupon = () => {
    setCouponCode("");
    setDiscount(0);
    setAppliedCoupon(null);
    setCouponError("");
  };

  /* ── Validation ── */
  const validate = (): string | null => {
    if (!name.trim()) return "Name is required";
    if (!/^[6-9][0-9]{9}$/.test(phone)) return "Enter a valid 10-digit phone number";
    if (!email.trim() || !validEmail) return "Enter a valid email address";
    if (!addressLine.trim()) return "Address is required";
    if (!/^[0-9]{6}$/.test(pincode)) return "Enter a valid 6-digit pincode";
    if (!shipping?.serviceable) return "Delivery is not available to this pincode";
    return null;
  };

  /* ── Submit ── */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ve = validate();
    if (ve) { setError(ve); return; }
    setError("");
    setStep("processing");

    try {
      const payload = {
        items: cart.items.map((i) => ({ productId: i.productId, variantId: i.variantId, quantity: i.quantity })),
        customer: {
          name: name.trim(),
          phone,
          email: email.trim(),
          addressLine: addressLine.trim(),
          city: city.trim() || undefined,
          state: state.trim() || undefined,
          pincode,
          notes: notes.trim() || undefined,
        },
        paymentMethod,
        couponCode: appliedCoupon ?? undefined,
      };

      const res = await initCheckout(payload, apiBase);
      const successUrl = `/order-success?order=${res.orderId}&token=${res.viewToken}`;

      if (paymentMethod === "cod") {
        clearCart();
        document.dispatchEvent(new CustomEvent("cart-updated"));
        window.location.href = successUrl;
        return;
      }

      await loadRazorpaySdk();

      const options: Record<string, unknown> = {
        key: razorpayKeyId,
        amount: res.amount,
        currency: "INR",
        order_id: res.razorpayOrderId,
        name: storeName,
        prefill: { name: name.trim(), contact: phone, email: email.trim() },
        handler: async (r: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          try {
            await verifyPayment({
              razorpayOrderId: r.razorpay_order_id,
              razorpayPaymentId: r.razorpay_payment_id,
              razorpaySignature: r.razorpay_signature,
            }, apiBase);
            clearCart();
            document.dispatchEvent(new CustomEvent("cart-updated"));
            window.location.href = successUrl;
          } catch {
            window.location.href = `/order-failed?order=${res.orderId}`;
          }
        },
        modal: { ondismiss: () => { setStep("form"); } },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", () => { window.location.href = `/order-failed?order=${res.orderId}`; });
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed. Please try again.");
      setStep("form");
    }
  };

  const thumbSrc = (image: string | undefined) =>
    image ? `${r2Url}/${image.replace(".webp", "-thumb.webp")}` : "";

  const itemCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);
  const submitting = step === "processing";
  const canSubmit = !submitting && shipping?.serviceable;

  return (
    <form onSubmit={handleSubmit} className="checkout__grid">
      {/* ━━━━━ LEFT: Form ━━━━━ */}
      <div className="checkout__col-form">

        {/* ── 01 / Contact ── */}
        <section className="ck-section">
          <header className="ck-section__head">
            <span className="ck-section__num">— 01 / Tell us</span>
            <h2 className="ck-section__title">Tell us <em>who.</em></h2>
          </header>
          <div className="ck-grid">
            <Field
              id="ck-name"
              label="Full name"
              required
              value={name}
              onChange={setName}
              placeholder="e.g. Anjali Mehta"
              autoComplete="name"
            />
            <div className="ck-grid ck-grid--2">
              <Field
                id="ck-phone"
                label="Phone"
                required
                inputMode="numeric"
                value={phone}
                onChange={(v) => setPhone(v.replace(/\D/g, "").slice(0, 10))}
                placeholder="10-digit number"
                autoComplete="tel"
              />
              <Field
                id="ck-email"
                label="Email"
                type="email"
                required
                value={email}
                onChange={setEmail}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
          </div>
        </section>

        {/* ── 02 / Delivery ── */}
        <section className="ck-section">
          <header className="ck-section__head">
            <span className="ck-section__num">— 02 / Delivery</span>
            <h2 className="ck-section__title">Where to <em>send it.</em></h2>
          </header>
          <div className="ck-grid">
            <Field
              id="ck-addr"
              label="Address"
              required
              multiline
              value={addressLine}
              onChange={setAddressLine}
              placeholder="Flat / house no., street, locality"
              autoComplete="street-address"
            />
            <div className="ck-grid ck-grid--3">
              <Field
                id="ck-city"
                label="City"
                value={city}
                onChange={setCity}
                placeholder="City"
                autoComplete="address-level2"
              />
              <div className="ck-field">
                <label htmlFor="ck-state" className="ck-field__label">State</label>
                <div className="ck-select-wrap">
                  <select
                    id="ck-state"
                    className="ck-select"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    autoComplete="address-level1"
                  >
                    <option value="">Select state</option>
                    {INDIAN_STATE_NAMES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                  <span className="ck-select-wrap__chevron" aria-hidden="true">›</span>
                </div>
              </div>
              <Field
                id="ck-pin"
                label="PIN code"
                required
                inputMode="numeric"
                value={pincode}
                onChange={(v) => setPincode(v.replace(/\D/g, "").slice(0, 6))}
                placeholder="6 digits"
                autoComplete="postal-code"
              />
            </div>

            {shippingLoading && (
              <span className="ck-status ck-status--loading">
                <span className="ck-status__spin" aria-hidden="true" />
                Checking the route…
              </span>
            )}
            {shippingError && (
              <span className="ck-status ck-status--err">— {shippingError}</span>
            )}
            {!shippingLoading && shipping?.serviceable && (
              <span className="ck-status ck-status--ok">
                — Delivers here{shipping.zoneName ? ` (${shipping.zoneName})` : ""} ·{" "}
                <em>{shipping.shippingCost === 0 ? "free shipping" : formatPrice(shipping.shippingCost)}</em>
              </span>
            )}

            <Field
              id="ck-notes"
              label="Notes for the shipper"
              multiline
              value={notes}
              onChange={setNotes}
              placeholder="Optional — gate code, time-of-day, anything else"
            />
          </div>
        </section>

        {/* ── 03 / Payment ── */}
        <section className="ck-section">
          <header className="ck-section__head">
            <span className="ck-section__num">— 03 / Settle</span>
            <h2 className="ck-section__title">How you'll <em>settle.</em></h2>
          </header>

          {!razorpayEnabled && !codEnabled ? (
            <p className="ck-status ck-status--err" style={{ marginTop: 8 }}>
              No payment methods available right now. Please try again later.
            </p>
          ) : (
            <div className="ck-pay-list">
              {razorpayEnabled && (
                <label className={`ck-pay${paymentMethod === "razorpay" ? " is-active" : ""}`}>
                  <span className="ck-pay__radio" aria-hidden="true">
                    {paymentMethod === "razorpay" && <span className="ck-pay__radio-dot" />}
                  </span>
                  <span className="ck-pay__body">
                    <span className="ck-pay__eye">— Razorpay</span>
                    <span className="ck-pay__name">Pay <em>online.</em></span>
                    <span className="ck-pay__hint">UPI, cards, net banking, wallets.</span>
                  </span>
                  <span className="ck-pay__brands">
                    <span className="ck-pay__brand">UPI</span>
                    <span className="ck-pay__brand">Visa</span>
                    <span className="ck-pay__brand">Wallet</span>
                  </span>
                  <input
                    type="radio"
                    name="pay"
                    className="sr-only"
                    style={{ position: "absolute", opacity: 0, pointerEvents: "none" }}
                    checked={paymentMethod === "razorpay"}
                    onChange={() => setPaymentMethod("razorpay")}
                  />
                </label>
              )}
              {codEnabled && (
                <label className={`ck-pay${paymentMethod === "cod" ? " is-active" : ""}`}>
                  <span className="ck-pay__radio" aria-hidden="true">
                    {paymentMethod === "cod" && <span className="ck-pay__radio-dot" />}
                  </span>
                  <span className="ck-pay__body">
                    <span className="ck-pay__eye">— Cash on delivery</span>
                    <span className="ck-pay__name">Pay <em>at the door.</em></span>
                    <span className="ck-pay__hint">Cash to the courier when it arrives.</span>
                  </span>
                  <input
                    type="radio"
                    name="pay"
                    style={{ position: "absolute", opacity: 0, pointerEvents: "none" }}
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                  />
                </label>
              )}
            </div>
          )}
        </section>
      </div>

      {/* ━━━━━ RIGHT: Manifest ━━━━━ */}
      <aside className="checkout__col-aside">
        <div className="ck-manifest">
          <header className="ck-manifest__head">
            <span className="ck-manifest__head-eye">— The manifest</span>
            <h2 className="ck-manifest__head-title">Your <em>harvest.</em></h2>
            <span className="ck-manifest__count">
              {pad2(cart.items.length)} {cart.items.length === 1 ? "line" : "lines"} · {pad2(itemCount)} {itemCount === 1 ? "jar" : "jars"}
            </span>
          </header>

          <div className="ck-manifest__body">
            <ol className="ck-manifest__list">
              {cart.items.map((item, idx) => {
                const src = thumbSrc(item.image);
                return (
                  <li key={`${item.productId}::${item.variantId}`} className="ck-manifest__item">
                    <span className="ck-manifest__num" aria-hidden="true">{pad2(idx + 1)}</span>
                    <span className="ck-manifest__thumb">
                      {src && (
                        <img
                          src={src}
                          alt=""
                          loading="lazy"
                          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                        />
                      )}
                      <span className="ck-manifest__qty-badge" aria-label={`Quantity ${item.quantity}`}>{item.quantity}</span>
                    </span>
                    <span>
                      <span
                        className="ck-manifest__name"
                        dangerouslySetInnerHTML={{ __html: item.name }}
                      />
                      {(item.variantName || item.baseUnit) && (
                        <span className="ck-manifest__meta">
                          {[item.variantName, item.baseUnit].filter(Boolean).join(" · ")}
                        </span>
                      )}
                    </span>
                    <span className="ck-manifest__line">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </li>
                );
              })}
            </ol>

            {/* Coupon */}
            {appliedCoupon ? (
              <div className="ck-coupon-applied">
                <span className="ck-coupon-applied__tag">— Coupon</span>
                <span className="ck-coupon-applied__code">{appliedCoupon}</span>
                <span className="ck-coupon-applied__amt">−{formatPrice(effectiveDiscount)}</span>
                <button
                  type="button"
                  className="ck-coupon-applied__remove"
                  onClick={removeCoupon}
                  aria-label="Remove coupon"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ) : (
              <div>
                <div className="ck-coupon">
                  <input
                    type="text"
                    className="ck-coupon__input"
                    value={couponCode}
                    onChange={(e) => { setCouponCode(e.target.value.toUpperCase()); setCouponError(""); }}
                    placeholder="Got a code?"
                    aria-label="Coupon code"
                  />
                  <button
                    type="button"
                    className="ck-coupon__apply"
                    onClick={handleApplyCoupon}
                    disabled={couponLoading || !couponCode.trim()}
                  >
                    {couponLoading ? "Checking…" : "Apply"}
                  </button>
                </div>
                {couponError && <p className="ck-coupon-error" style={{ marginTop: 6 }}>— {couponError}</p>}
              </div>
            )}

            {/* Totals */}
            <div className="ck-totals">
              <div className="ck-total-row">
                <span className="ck-total-row__lbl">— Subtotal</span>
                <span className="ck-total-row__rule" aria-hidden="true" />
                <span className="ck-total-row__val">{formatPrice(subtotal)}</span>
              </div>
              {effectiveDiscount > 0 && (
                <div className="ck-total-row ck-total-row--discount">
                  <span className="ck-total-row__lbl">— Discount</span>
                  <span className="ck-total-row__rule" aria-hidden="true" />
                  <span className="ck-total-row__val">−{formatPrice(effectiveDiscount)}</span>
                </div>
              )}
              <div className={`ck-total-row${shipping && shippingCost === 0 ? " ck-total-row--free" : ""}${!shipping ? " ck-total-row--placeholder" : ""}`}>
                <span className="ck-total-row__lbl">— Shipping</span>
                <span className="ck-total-row__rule" aria-hidden="true" />
                <span className="ck-total-row__val">
                  {shipping
                    ? shippingCost === 0
                      ? "Free"
                      : formatPrice(shippingCost)
                    : "—"}
                </span>
              </div>

              <div className="ck-total-row ck-total-row--big">
                <span className="ck-total-row__lbl">— Total</span>
                <span className="ck-total-row__rule" aria-hidden="true" />
                <span className="ck-total-row__val">{formatPrice(total)}</span>
              </div>
            </div>

            {error && (
              <div className="ck-error" role="alert">
                <svg className="ck-error__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="15" y1="9" x2="9" y2="15" />
                  <line x1="9" y1="9" x2="15" y2="15" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            <button type="submit" className="ck-submit" disabled={!canSubmit}>
              {submitting ? (
                <>
                  <span className="ck-status__spin" aria-hidden="true" style={{ borderTopColor: "var(--cream-50)" }} />
                  Settling…
                </>
              ) : paymentMethod === "cod" ? (
                <>
                  Place the order
                  <em>· COD</em>
                  <svg className="arrow" width="18" height="14" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="1" y1="7" x2="20" y2="7" />
                    <polyline points="14 1 20 7 14 13" />
                  </svg>
                </>
              ) : (
                <>
                  Pay <em>{formatPrice(total)}</em>
                  <svg className="arrow" width="18" height="14" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="1" y1="7" x2="20" y2="7" />
                    <polyline points="14 1 20 7 14 13" />
                  </svg>
                </>
              )}
            </button>

            <p className="ck-fineprint">
              Tax included where applicable. By placing this order you agree to our terms.
            </p>

            <div className="ck-trust">
              <span className="ck-trust__item"><span className="ck-trust__dot" aria-hidden="true" />Secure</span>
              <span className="ck-trust__item"><span className="ck-trust__dot" aria-hidden="true" />Hand-packed</span>
              <span className="ck-trust__item"><span className="ck-trust__dot" aria-hidden="true" />Tracked</span>
            </div>
          </div>
        </div>
      </aside>

      {/* ━━━━━ MOBILE: sticky bar ━━━━━ */}
      <div className="ck-stickybar">
        <div className="ck-stickybar__col">
          <span className="ck-stickybar__lbl">— Total</span>
          <span className="ck-stickybar__val"><em>{formatPrice(total)}</em></span>
        </div>
        <button type="submit" className="ck-stickybar__btn" disabled={!canSubmit}>
          {submitting
            ? "Settling…"
            : paymentMethod === "cod"
              ? "Place order"
              : "Pay now"}
          {!submitting && (
            <svg className="arrow" width="16" height="12" viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <line x1="1" y1="7" x2="20" y2="7" />
              <polyline points="14 1 20 7 14 13" />
            </svg>
          )}
        </button>
      </div>
    </form>
  );
}

/* ━━━━━━━━━━━━━━━ Field ━━━━━━━━━━━━━━━ */

interface FieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  type?: string;
  inputMode?: "text" | "numeric" | "tel" | "email";
  multiline?: boolean;
  autoComplete?: string;
}

function Field({ id, label, value, onChange, placeholder, required, type = "text", inputMode, multiline, autoComplete }: FieldProps) {
  return (
    <div className="ck-field">
      <label htmlFor={id} className="ck-field__label">
        {label}{required && <em>required</em>}
      </label>
      {multiline ? (
        <textarea
          id={id}
          className="ck-textarea"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={2}
          autoComplete={autoComplete}
        />
      ) : (
        <input
          id={id}
          type={type}
          className="ck-input"
          inputMode={inputMode}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
        />
      )}
    </div>
  );
}
