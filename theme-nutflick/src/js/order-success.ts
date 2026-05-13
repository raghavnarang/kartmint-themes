import { fetchOrder, formatPrice, formatDate, capitalise, clearCart } from "@kartmint/storefront-kit";

const apiBase = (window as any).__API_BASE__ ?? "";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;

function setText(id: string, value: string) {
  const el = $(id);
  if (el) el.textContent = value;
}

async function init() {
  const loadingEl = $("op-loading");
  const detailsEl = $("op-details");
  const errorEl = $("op-error");
  if (!loadingEl || !detailsEl || !errorEl) return;

  // Clear cart after successful order
  clearCart();
  window.dispatchEvent(new CustomEvent("cart-updated"));

  const params = new URLSearchParams(window.location.search);
  const orderId = Number(params.get("order"));
  const token = params.get("token");

  if (!orderId || !token) {
    loadingEl.classList.add("hidden");
    errorEl.classList.remove("hidden");
    return;
  }

  try {
    const order = await fetchOrder(orderId, token, apiBase);

    // Header — order number + status pill
    setText("op-order-number", order.orderNumber);
    const statusPill = $("op-status-pill");
    if (statusPill) {
      statusPill.textContent = capitalise(order.status);
      statusPill.classList.remove("op-receipt__pill--paid", "op-receipt__pill--pending");
      statusPill.classList.add(
        order.paymentStatus === "paid" ? "op-receipt__pill--paid" : "op-receipt__pill--pending"
      );
    }

    // Stamp text — payment-status driven
    const stampMark = $("op-stamp-mark");
    const stampSub = $("op-stamp-sub");
    if (stampMark && stampSub) {
      if (order.paymentStatus === "paid") {
        stampMark.textContent = "Paid.";
        stampSub.textContent = "Confirmed";
      } else if (order.paymentMethod === "cod") {
        stampMark.textContent = "Booked.";
        stampSub.textContent = "Pay on delivery";
      } else {
        stampMark.textContent = "Filed.";
        stampSub.textContent = "Awaiting";
      }
    }

    // Meta cells
    setText("op-meta-date", formatDate(order.createdAt));
    const paymentLabel = order.paymentMethod === "cod" ? "Cash on delivery" : "Online";
    const statusSuffix = order.paymentStatus === "paid"
      ? " · Paid"
      : order.paymentStatus === "pending"
      ? " · Pending"
      : "";
    setText("op-meta-payment", paymentLabel + statusSuffix);
    setText("op-meta-items", `${order.items.length} item${order.items.length === 1 ? "" : "s"}`);

    // Items list — clone <template>
    const itemsContainer = $("op-items");
    const itemTpl = $<HTMLTemplateElement>("tpl-op-item") as HTMLTemplateElement | null;
    if (itemsContainer && itemTpl) {
      order.items.forEach((item, i) => {
        const clone = itemTpl.content.cloneNode(true) as DocumentFragment;
        const num = clone.querySelector("[data-num]") as HTMLElement | null;
        const name = clone.querySelector("[data-name]") as HTMLElement | null;
        const variant = clone.querySelector("[data-variant]") as HTMLElement | null;
        const qty = clone.querySelector("[data-qty]") as HTMLElement | null;
        const line = clone.querySelector("[data-line]") as HTMLElement | null;
        if (num) num.textContent = String(i + 1).padStart(2, "0");
        if (name) name.textContent = item.productName;
        if (variant) {
          if (item.variantName) variant.textContent = item.variantName;
          else variant.remove();
        }
        if (qty) qty.textContent = `× ${item.quantity}`;
        if (line) line.textContent = formatPrice(item.price * item.quantity);
        itemsContainer.appendChild(clone);
      });
    }

    // Price breakdown
    const breakdown = $("op-breakdown");
    const rowTpl = $<HTMLTemplateElement>("tpl-op-row") as HTMLTemplateElement | null;
    function addRow(label: string, value: string, modifier?: string) {
      if (!breakdown || !rowTpl) return;
      const clone = rowTpl.content.cloneNode(true) as DocumentFragment;
      const row = clone.querySelector(".op-receipt__row") as HTMLElement | null;
      const lbl = clone.querySelector("[data-row-label]") as HTMLElement | null;
      const val = clone.querySelector("[data-row-val]") as HTMLElement | null;
      if (modifier && row) row.classList.add(modifier);
      if (lbl) lbl.textContent = label;
      if (val) val.textContent = value;
      breakdown.appendChild(clone);
    }

    addRow("Subtotal", formatPrice(order.subtotalAmount));
    if (order.discountAmount > 0) {
      const lbl = "Discount" + (order.couponCode ? ` · ${order.couponCode}` : "");
      addRow(lbl, `-${formatPrice(order.discountAmount)}`, "op-receipt__row--discount");
    }
    if (order.shippingAmount > 0) {
      addRow("Shipping", formatPrice(order.shippingAmount));
    } else {
      addRow("Shipping", "Free", "op-receipt__row--free");
    }
    if (order.taxTotal > 0) {
      addRow("Tax", formatPrice(order.taxTotal));
    }
    setText("op-total", formatPrice(order.totalAmount));

    // Address card
    setText("op-ship-name", order.customerName);
    const addrParts = [order.addressLine, order.city, order.state].filter(Boolean) as string[];
    setText("op-ship-line1", addrParts.join(", "));
    setText("op-ship-line2", order.pincode);
    setText("op-ship-phone", `Tel · ${order.customerPhone}`);

    loadingEl.classList.add("hidden");
    detailsEl.classList.remove("hidden");
  } catch {
    loadingEl.classList.add("hidden");
    errorEl.classList.remove("hidden");
  }
}

init();
