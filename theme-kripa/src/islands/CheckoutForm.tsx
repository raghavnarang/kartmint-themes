import { useState, useEffect } from "react";
import {
  getCart,
  getCartTotal,
  clearCart,
  initCheckout,
  verifyPayment,
  validateCoupon,
  checkShipping,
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

const fmt = (paise: number) => `\u20B9${(paise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

interface Props {
  apiBase: string;
  razorpayKeyId: string;
  r2Url: string;
  codEnabled?: boolean;
  razorpayEnabled?: boolean;
}

type Step = "form" | "processing";

export default function CheckoutForm({ apiBase, razorpayKeyId, r2Url, codEnabled = true, razorpayEnabled = true }: Props) {
  /* ── tiny SVG icons (must be inside component for Astro SSR compat) ── */
  const Icon = {
    user: <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    phone: <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>,
    mail: <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
    map: <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>,
    note: <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
    shield: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    lock: <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>,
    tag: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>,
    truck: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>,
    check: <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
    x: <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    star: <svg width="10" height="10" viewBox="0 0 10 10"><path d="M5 0L6.5 3.5L10 5L6.5 6.5L5 10L3.5 6.5L0 5L3.5 3.5Z" fill="#C9973E"/></svg>,
    chevron: <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="6 9 12 15 18 9"/></svg>,
    loader: <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="56" strokeDashoffset="14" strokeLinecap="round"/></svg>,
  };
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
  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">(razorpayEnabled ? "razorpay" : "cod");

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

  /* ── Read cart client-side + stay in sync with other islands ── */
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
      checkShipping({ pincode, items: cart.items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })), couponCode: appliedCoupon || undefined, customerEmail: email.trim() }, apiBase)
        .then((res) => {
          if (cancelled) return;
          if (!res.serviceable) { setShippingError("Delivery not available to this pincode"); setShipping(null); }
          else setShipping(res);
        })
        .catch((err) => { if (!cancelled) { setShippingError(err instanceof Error ? err.message : "Shipping check failed"); setShipping(null); } })
        .finally(() => { if (!cancelled) setShippingLoading(false); });
    }, 500);
    return () => { cancelled = true; clearTimeout(t); };
  }, [pincode, apiBase, appliedCoupon, validEmail, email]);

  /* ── Loading / Empty cart ── */
  if (!ready) {
    return (
      <div className="text-center py-20">
        <span className="inline-block w-6 h-6 border-2 border-plum/30 border-t-plum rounded-full animate-spin" />
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-petal-white flex items-center justify-center">
          <svg className="w-7 h-7 text-orchid" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
        </div>
        <p className="font-body text-dusty mb-3 text-[15px]">Your cart is empty</p>
        <a href="/products" className="inline-flex items-center gap-1.5 font-body text-[14px] font-semibold text-plum hover:text-mauve transition-colors">
          Browse products
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </a>
      </div>
    );
  }

  /* ── Coupon handlers ── */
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
    } finally { setCouponLoading(false); }
  };

  const removeCoupon = () => { setCouponCode(""); setDiscount(0); setAppliedCoupon(null); setCouponError(""); };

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
        customer: { name: name.trim(), phone, email: email.trim(), addressLine: addressLine.trim(), city: city.trim() || undefined, state: state.trim() || undefined, pincode, notes: notes.trim() || undefined },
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

      const options: Record<string, unknown> = {
        key: razorpayKeyId,
        amount: res.amount,
        currency: "INR",
        order_id: res.razorpayOrderId,
        name: document.title.replace(" — Checkout", ""),
        prefill: { name: name.trim(), contact: phone, email: email.trim() },
        handler: async (r: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          try {
            await verifyPayment({ razorpayOrderId: r.razorpay_order_id, razorpayPaymentId: r.razorpay_payment_id, razorpaySignature: r.razorpay_signature }, apiBase);
            clearCart();
            document.dispatchEvent(new CustomEvent("cart-updated"));
            window.location.href = successUrl;
          } catch { window.location.href = `/order-failed?order=${res.orderId}`; }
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

  /* ── Helpers ── */
  const thumbSrc = (image: string | undefined) => image ? `${r2Url}/${image.replace(".webp", "-thumb.webp")}` : "";

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 sm:gap-8 lg:grid-cols-[1fr_380px]">

      {/* ━━━━━ LEFT: Form ━━━━━ */}
      <div className="space-y-6 min-w-0">

        {/* ── Contact ── */}
        <section className="rounded-[14px] bg-white border border-cloud p-4 sm:p-6 shadow-xs">
          <SectionHead icon={Icon.user} label="Contact Details" />
          <div className="space-y-4 mt-5">
            <Field id="ck-name" label="Full Name" required icon={Icon.user}
              value={name} onChange={(v) => setName(v)} placeholder="e.g. Radhika Sharma" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="ck-phone" label="Phone" required icon={Icon.phone} inputMode="numeric"
                value={phone} onChange={(v) => setPhone(v.replace(/\D/g, "").slice(0, 10))} placeholder="10-digit number" />
              <Field id="ck-email" label="Email" required icon={Icon.mail} type="email"
                value={email} onChange={(v) => setEmail(v)} placeholder="you@example.com" />
            </div>
          </div>
        </section>

        {/* ── Delivery ── */}
        <section className="rounded-[14px] bg-white border border-cloud p-4 sm:p-6 shadow-xs">
          <SectionHead icon={Icon.map} label="Delivery Address" />
          <div className="space-y-4 mt-5">
            <Field id="ck-addr" label="Address" required icon={Icon.map} multiline
              value={addressLine} onChange={(v) => setAddressLine(v)} placeholder="House / flat no., street, locality" />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field id="ck-city" label="City" value={city} onChange={(v) => setCity(v)} placeholder="City" />
              <div>
                <label htmlFor="ck-state" className="block font-body text-[12px] font-semibold text-mahak-slate mb-1.5 tracking-wide">State</label>
                <div className="relative">
                  <select id="ck-state" value={state} onChange={(e) => setState(e.target.value)}
                    className="w-full h-[44px] rounded-[10px] border border-cloud bg-white pl-3.5 pr-8 font-body text-[14px] text-ink appearance-none focus:outline-none focus:border-plum focus:ring-1 focus:ring-plum/20 transition-all cursor-pointer">
                    <option value="">Select</option>
                    {INDIAN_STATE_NAMES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-dusty pointer-events-none">{Icon.chevron}</span>
                </div>
              </div>
              <Field id="ck-pin" label="PIN Code" required inputMode="numeric"
                value={pincode} onChange={(v) => setPincode(v.replace(/\D/g, "").slice(0, 6))} placeholder="6 digits" />
            </div>
            {shippingLoading && <p className="mt-1.5 text-[12px] text-dusty flex items-center gap-1.5"><span className="inline-block w-3 h-3 border-2 border-plum/30 border-t-plum rounded-full animate-spin" />Checking delivery...</p>}
            {shippingError && <p className="mt-1.5 text-[12px] text-[#B94A4A]">{shippingError}</p>}
            {shipping?.serviceable && (
              <p className="mt-1.5 text-[12px] text-[#4A7A5C] flex items-center gap-1">
                {Icon.check}
                Delivers here{shipping.zoneName ? ` (${shipping.zoneName})` : ""} — {shipping.shippingCost === 0 ? "Free" : fmt(shipping.shippingCost)}
              </p>
            )}

            <Field id="ck-notes" label="Order Notes" icon={Icon.note}
              value={notes} onChange={(v) => setNotes(v)} placeholder="Any special instructions (optional)" />
          </div>
        </section>

        {/* ── Payment ── */}
        <section className="rounded-[14px] bg-white border border-cloud p-4 sm:p-6 shadow-xs">
          <SectionHead icon={Icon.lock} label="Payment Method" />
          {!razorpayEnabled && !codEnabled && (
            <p className="mt-4 font-body text-[13px] text-[#B94A4A]">No payment methods available. Please try again later.</p>
          )}
          <div className="space-y-3 mt-5">
            {razorpayEnabled && (
              <label className={`flex items-center gap-3 sm:gap-4 rounded-[12px] border-[1.5px] p-3 sm:p-4 cursor-pointer transition-all ${paymentMethod === "razorpay" ? "border-plum bg-petal-white/50 shadow-xs" : "border-cloud hover:border-mist"}`}>
                <span className={`w-[18px] h-[18px] rounded-full border-[1.5px] flex items-center justify-center shrink-0 transition-all ${paymentMethod === "razorpay" ? "border-plum bg-plum" : "border-cloud"}`}>
                  {paymentMethod === "razorpay" && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                </span>
                <div className="flex-1">
                  <span className="font-body text-[14px] font-semibold text-deep-plum">Pay Online</span>
                  <span className="font-body text-[12px] text-dusty ml-2">UPI, Cards, Net Banking, Wallets</span>
                </div>
                <div className="flex gap-1.5 max-sm:hidden">
                  {["UPI", "VISA", "Wallet"].map((m) => (
                    <span key={m} className="font-body text-[9px] font-bold text-dusty bg-pearl py-0.5 px-2 rounded">{m}</span>
                  ))}
                </div>
                <input type="radio" name="pay" className="sr-only" checked={paymentMethod === "razorpay"} onChange={() => setPaymentMethod("razorpay")} />
              </label>
            )}
            {codEnabled && (
              <label className={`flex items-center gap-3 sm:gap-4 rounded-[12px] border-[1.5px] p-3 sm:p-4 cursor-pointer transition-all ${paymentMethod === "cod" ? "border-plum bg-petal-white/50 shadow-xs" : "border-cloud hover:border-mist"}`}>
                <span className={`w-[18px] h-[18px] rounded-full border-[1.5px] flex items-center justify-center shrink-0 transition-all ${paymentMethod === "cod" ? "border-plum bg-plum" : "border-cloud"}`}>
                  {paymentMethod === "cod" && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                </span>
                <span className="font-body text-[14px] font-semibold text-deep-plum">Cash on Delivery</span>
                <input type="radio" name="pay" className="sr-only" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} />
              </label>
            )}
          </div>
        </section>
      </div>

      {/* ━━━━━ RIGHT: Order Summary ━━━━━ */}
      <aside className="min-w-0 lg:self-start lg:sticky lg:top-[120px]">
        <div className="rounded-[14px] overflow-hidden border border-cloud shadow-sm">

          {/* Summary header */}
          <div className="bg-[linear-gradient(135deg,#3D1F3A,#5C2D5E)] px-4 py-3 sm:px-5 sm:py-4 flex items-center justify-between">
            <h2 className="font-heading text-[18px] font-semibold text-snow-petal">Order Summary</h2>
            <span className="font-body text-[11px] font-bold text-rose-blush/70 bg-white/10 rounded-full px-2.5 py-0.5">{cart.items.length} {cart.items.length === 1 ? "item" : "items"}</span>
          </div>

          <div className="bg-white p-4 sm:p-5 space-y-4 sm:space-y-5">
            {/* Items */}
            <ul className="space-y-3 -mx-1 px-1">
              {cart.items.map((item) => (
                <li key={`${item.productId}::${item.variantId}`} className="flex gap-3 items-start">
                  <div className="relative shrink-0">
                    <div className="w-14 h-14 rounded-[10px] bg-[linear-gradient(135deg,#FDE8F0,#F5D6E8)] border border-cloud overflow-hidden">
                      {thumbSrc(item.image) && <img src={thumbSrc(item.image)} alt="" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />}
                    </div>
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-deep-plum text-white text-[10px] font-bold flex items-center justify-center px-1">{item.quantity}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-body text-[13px] font-semibold text-deep-plum leading-tight truncate">{item.name}</p>
                    {item.variantName && <p className="font-body text-[11px] text-dusty mt-0.5">{item.variantName}</p>}
                  </div>
                  <span className="font-body text-[13px] font-semibold text-deep-plum shrink-0">{fmt(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>

            {/* Divider */}
            <div className="h-px bg-cloud" />

            {/* Coupon */}
            {appliedCoupon ? (
              <div className="flex items-center justify-between bg-[#EDF5F0] rounded-[10px] px-3.5 py-2.5">
                <div className="flex items-center gap-2 text-[#4A7A5C]">
                  {Icon.tag}
                  <span className="font-body text-[13px] font-semibold">{appliedCoupon}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-body text-[13px] font-semibold text-[#4A7A5C]">&minus;{fmt(effectiveDiscount)}</span>
                  <button type="button" onClick={removeCoupon} className="text-dusty hover:text-[#B94A4A] transition-colors">{Icon.x}</button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                <input type="text" value={couponCode} onChange={(e) => { setCouponCode(e.target.value.toUpperCase()); setCouponError(""); }}
                  className="flex-1 min-w-0 h-[40px] rounded-[10px] border border-cloud px-3.5 font-body text-[13px] text-ink placeholder:text-mist focus:outline-none focus:border-plum transition-all"
                  placeholder="Coupon code" />
                <button type="button" onClick={handleApplyCoupon} disabled={couponLoading || !couponCode.trim()}
                  className="h-[40px] px-4 rounded-[10px] bg-deep-plum text-white font-body text-[12px] font-bold tracking-wide disabled:opacity-40 hover:bg-plum transition-all">
                  {couponLoading ? "..." : "Apply"}
                </button>
              </div>
            )}
            {couponError && <p className="font-body text-[12px] text-[#B94A4A] -mt-2">{couponError}</p>}

            {/* Divider */}
            <div className="h-px bg-cloud" />

            {/* Totals */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="font-body text-[13px] text-dusty">Subtotal</span>
                <span className="font-body text-[13px] text-mahak-slate">{fmt(subtotal)}</span>
              </div>
              {effectiveDiscount > 0 && (
                <div className="flex justify-between">
                  <span className="font-body text-[13px] text-[#4A7A5C]">Discount</span>
                  <span className="font-body text-[13px] text-[#4A7A5C]">&minus;{fmt(effectiveDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="font-body text-[13px] text-dusty flex items-center gap-1">{Icon.truck} Shipping</span>
                <span className="font-body text-[13px] text-mahak-slate">
                  {shipping ? (shippingCost === 0 ? <span className="text-[#4A7A5C] font-semibold">Free</span> : fmt(shippingCost)) : "—"}
                </span>
              </div>
            </div>

            {/* Total */}
            <div className="bg-pearl/60 rounded-[10px] px-4 py-3 flex justify-between items-center -mx-1">
              <span className="font-heading text-[17px] font-semibold text-deep-plum">Total</span>
              <span className="font-body text-[22px] font-bold text-deep-plum tracking-tight">{fmt(total)}</span>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2 bg-[#FAEDED] rounded-[10px] px-3.5 py-2.5 border-l-[3px] border-[#B94A4A]">
                <svg className="w-4 h-4 text-[#B94A4A] shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                <p className="font-body text-[13px] text-[#B94A4A]">{error}</p>
              </div>
            )}

            {/* Submit — hidden on mobile, shown in sticky bar instead */}
            <button type="submit" disabled={step === "processing" || !shipping?.serviceable}
              className="hidden lg:flex w-full h-[48px] rounded-[10px] bg-[linear-gradient(135deg,#B85A1A,#D4772C)] text-white font-body text-[15px] font-bold tracking-[0.3px] border-none cursor-pointer shadow-[0_4px_16px_rgba(212,119,44,0.25)] hover:shadow-[0_6px_24px_rgba(212,119,44,0.35)] hover:brightness-105 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all items-center justify-center gap-2">
              {step === "processing" ? (
                <>{Icon.loader} Processing...</>
              ) : paymentMethod === "cod" ? (
                <>Place Order &middot; COD</>
              ) : (
                <>{Icon.lock} Pay {fmt(total)}</>
              )}
            </button>

            {/* Fine print */}
            <p className="text-center font-body text-[11px] text-mist leading-relaxed">
              Tax included where applicable. By placing this order you agree to our terms.
            </p>

            {/* Trust strip */}
            <div className="flex items-center justify-center gap-4 pt-1">
              <span className="flex items-center gap-1 font-body text-[10px] text-dusty">{Icon.shield} Secure</span>
              <span className="flex items-center gap-1 font-body text-[10px] text-dusty">{Icon.truck} Fast Delivery</span>
              <span className="flex items-center gap-1 font-body text-[10px] text-dusty">{Icon.star} Handcrafted</span>
            </div>
          </div>
        </div>
      </aside>

      {/* ━━━━━ MOBILE: Sticky bottom bar ━━━━━ */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-cloud px-4 py-3 flex items-center gap-3 lg:hidden shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="flex-1 min-w-0">
          <span className="font-body text-[11px] text-dusty block">Total</span>
          <span className="font-body text-[20px] font-bold text-deep-plum leading-tight">{fmt(total)}</span>
        </div>
        <button type="submit" disabled={step === "processing" || !shipping?.serviceable}
          className="h-[44px] px-6 rounded-[10px] bg-[linear-gradient(135deg,#B85A1A,#D4772C)] text-white font-body text-[14px] font-bold tracking-[0.3px] border-none cursor-pointer shadow-[0_4px_16px_rgba(212,119,44,0.25)] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 shrink-0">
          {step === "processing" ? (
            <>{Icon.loader} Processing...</>
          ) : paymentMethod === "cod" ? (
            <>Place Order</>
          ) : (
            <>{Icon.lock} Pay Now</>
          )}
        </button>
      </div>
      {/* Spacer so content isn't hidden behind sticky bar on mobile */}
      <div className="h-20 lg:hidden" />
    </form>
  );
}

/* ━━━━━ Shared sub-components ━━━━━ */

function SectionHead({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="text-plum">{icon}</span>
      <h2 className="font-heading text-[17px] sm:text-[20px] font-semibold text-deep-plum">{label}</h2>
    </div>
  );
}

interface FieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  type?: string;
  inputMode?: "text" | "numeric" | "tel" | "email";
  icon?: React.ReactNode;
  multiline?: boolean;
}

function Field({ id, label, value, onChange, placeholder, required, type = "text", inputMode, icon, multiline }: FieldProps) {
  const cls = "w-full h-[44px] rounded-[10px] border border-cloud bg-white font-body text-[14px] text-ink placeholder:text-mist focus:outline-none focus:border-plum focus:ring-1 focus:ring-plum/20 transition-all";
  return (
    <div>
      <label htmlFor={id} className="block font-body text-[12px] font-semibold text-mahak-slate mb-1.5 tracking-wide">
        {label}{required && <span className="text-saffron ml-0.5">*</span>}
      </label>
      {multiline ? (
        <textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={2}
          className={`${cls} h-auto py-2.5 px-3.5 resize-none`} />
      ) : (
        <div className="relative">
          {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-mist">{icon}</span>}
          <input id={id} type={type} inputMode={inputMode} value={value} onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder} required={required}
            className={`${cls} ${icon ? "pl-10" : "pl-3.5"} pr-3.5`} />
        </div>
      )}
    </div>
  );
}
