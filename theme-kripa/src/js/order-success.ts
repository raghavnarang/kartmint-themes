import { fetchOrder, formatPrice, formatDate, capitalise, clearCart } from "@kartmint/storefront-kit";

const apiBase = (window as any).__API_BASE__ ?? "";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;

function escapeHtml(str: string): string {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

async function init() {
  const loadingEl = $("order-loading")!;
  const detailsEl = $("order-details")!;
  const errorEl = $("order-error")!;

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

    // Meta
    $("order-number")!.textContent = order.orderNumber;
    $("order-date")!.textContent = formatDate(order.createdAt);
    $("order-status")!.textContent = capitalise(order.status);

    const paymentLabel = order.paymentMethod === "cod" ? "Cash on Delivery" : "Online Payment";
    const statusSuffix = order.paymentStatus === "paid" ? " (Paid)" : order.paymentStatus === "pending" ? " (Pending)" : "";
    $("order-payment")!.textContent = paymentLabel + statusSuffix;

    // Items — clone <template> for each
    const itemsContainer = $("order-items")!;
    const itemTpl = $<HTMLTemplateElement>("tpl-order-item")!;
    for (const item of order.items) {
      const clone = (itemTpl.content.cloneNode(true) as DocumentFragment);
      clone.querySelector("[data-name]")!.textContent = item.productName;
      const variantEl = clone.querySelector("[data-variant]") as HTMLElement;
      if (item.variantName) {
        variantEl.textContent = `(${item.variantName})`;
      } else {
        variantEl.remove();
      }
      clone.querySelector("[data-qty]")!.textContent = `× ${item.quantity}`;
      clone.querySelector("[data-line-total]")!.textContent = formatPrice(item.price * item.quantity);
      itemsContainer.appendChild(clone);
    }

    // Price breakdown — clone <template> for each row
    const breakdownContainer = $("price-breakdown")!;
    const rowTpl = $<HTMLTemplateElement>("tpl-price-row")!;

    function addPriceRow(label: string, value: string, cls = "text-deep-plum") {
      const clone = (rowTpl.content.cloneNode(true) as DocumentFragment);
      clone.querySelector("[data-label]")!.textContent = label;
      const valEl = clone.querySelector("[data-value]") as HTMLElement;
      valEl.textContent = value;
      valEl.className = `font-medium ${cls}`;
      breakdownContainer.appendChild(clone);
    }

    addPriceRow("Subtotal", formatPrice(order.subtotalAmount));
    if (order.discountAmount > 0) {
      const discLabel = "Discount" + (order.couponCode ? ` (${escapeHtml(order.couponCode)})` : "");
      addPriceRow(discLabel, `-${formatPrice(order.discountAmount)}`, "text-success");
    }
    if (order.shippingAmount > 0) {
      addPriceRow("Shipping", formatPrice(order.shippingAmount));
    } else {
      addPriceRow("Shipping", "Free", "text-success");
    }
    if (order.taxTotal > 0) {
      addPriceRow("Tax", formatPrice(order.taxTotal));
    }
    $("order-total")!.textContent = formatPrice(order.totalAmount);

    // Address
    $("order-customer-name")!.textContent = order.customerName;
    const addressParts = [order.addressLine, order.city, order.state, order.pincode].filter(Boolean);
    $("order-address")!.textContent = addressParts.join(", ");
    $("order-phone")!.textContent = `Phone: ${order.customerPhone}`;

    // Show
    loadingEl.classList.add("hidden");
    detailsEl.classList.remove("hidden");
  } catch {
    loadingEl.classList.add("hidden");
    errorEl.classList.remove("hidden");
  }
}

init();
