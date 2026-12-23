"use client";

import React, { useState } from "react";
import { X, Trash2, Plus, Minus, CheckCircle2, ShoppingBag } from "lucide-react";
import type { Order, OutletProfile } from "@/lib/schema";

export interface CartLine {
  key: string;
  productId: string;
  name: string;
  variantLabel?: string;
  unitPrice: number;
  quantity: number;
  maxStock: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  outlet: OutletProfile;
  cart: CartLine[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveLine: (key: string) => void;
  onOrderSuccess: (order: Order) => void;
}

export function CartDrawer({
  isOpen,
  outlet,
  cart,
  onClose,
  onUpdateQty,
  onRemoveLine,
  onOrderSuccess,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [pickupSlot, setPickupSlot] = useState(
    outlet.pickupSlots[0] || "ASAP (20 mins)"
  );
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  if (!isOpen) return null;

  const subtotal = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const tax = subtotal * outlet.taxRate;
  const total = subtotal + tax;

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          pickupSlot,
          notes,
          items: cart.map((c) => ({
            productId: c.productId,
            variantLabel: c.variantLabel,
            quantity: c.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not place order.");
        return;
      }

      setConfirmedOrder(data.order);
      onOrderSuccess(data.order);
      setCustomerName("");
      setCustomerPhone("");
      setNotes("");
    } catch {
      setErrorMsg("Network error while placing your pickup order.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Pickup Bag"
      onClick={onClose}
    >
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <ShoppingBag size={20} />
            <h2
              style={{
                fontFamily: "var(--font-display), Georgia, serif",
                fontSize: "1.5rem",
                margin: 0,
              }}
            >
              Pickup Bag
            </h2>
          </div>
          <button
            id="btn-close-cart"
            type="button"
            className="icon-btn"
            style={{ padding: "0.4rem" }}
            onClick={() => {
              setConfirmedOrder(null);
              onClose();
            }}
            aria-label="Close pickup bag"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {confirmedOrder ? (
            <div style={{ padding: "1rem 0" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.65rem",
                  color: "var(--sage-leaf)",
                }}
              >
                <CheckCircle2 size={28} />
                <div>
                  <div style={{ fontSize: "0.8rem", fontWeight: 700 }}>
                    PICKUP ORDER CONFIRMED
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-display), Georgia, serif",
                      fontSize: "1.6rem",
                      fontWeight: 700,
                      color: "var(--ink-primary)",
                    }}
                  >
                    Order {confirmedOrder.orderNumber}
                  </div>
                </div>
              </div>

              <div
                style={{
                  marginTop: "1.25rem",
                  padding: "1rem",
                  borderRadius: "var(--radius-md)",
                  background: "var(--bg-cream)",
                  border: "1px solid var(--border-warm)",
                  fontSize: "0.9rem",
                }}
              >
                <div>
                  <strong>Outlet:</strong> {outlet.name} ({outlet.address})
                </div>
                <div style={{ marginTop: "0.35rem" }}>
                  <strong>Pickup Slot:</strong> {confirmedOrder.pickupSlot}
                </div>
                <div style={{ marginTop: "0.35rem" }}>
                  <strong>Total Paid at Counter:</strong>{" "}
                  {outlet.currencySymbol}
                  {confirmedOrder.total.toFixed(2)}
                </div>
              </div>

              <button
                id="btn-new-order-after-receipt"
                type="button"
                className="btn-primary"
                style={{ width: "100%", marginTop: "1.25rem" }}
                onClick={() => {
                  setConfirmedOrder(null);
                  onClose();
                }}
              >
                Back to Bakery Menu
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "3rem 1rem",
                color: "var(--ink-muted)",
              }}
            >
              <ShoppingBag
                size={36}
                style={{ margin: "0 auto 0.75rem", opacity: 0.45 }}
              />
              <p style={{ margin: 0, fontWeight: 600 }}>
                Your pickup bag is empty.
              </p>
              <p style={{ margin: "0.35rem 0 0", fontSize: "0.88rem" }}>
                Add warm loaves, croissants, or tarts from today&apos;s bake.
              </p>
            </div>
          ) : (
            <>
              <div>
                {cart.map((line) => (
                  <div key={line.key} className="cart-item-row">
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: "0.94rem" }}>
                        {line.name}
                      </div>
                      {line.variantLabel && (
                        <div
                          style={{
                            fontSize: "0.78rem",
                            color: "var(--ink-muted)",
                          }}
                        >
                          {line.variantLabel}
                        </div>
                      )}
                      <div
                        style={{
                          fontSize: "0.84rem",
                          color: "var(--crust-amber)",
                          fontWeight: 600,
                          marginTop: "0.15rem",
                        }}
                      >
                        {outlet.currencySymbol}
                        {(line.unitPrice * line.quantity).toFixed(2)}
                      </div>
                    </div>

                    <div className="qty-stepper">
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label={`Decrease ${line.name}`}
                        onClick={() => onUpdateQty(line.key, -1)}
                      >
                        <Minus size={12} />
                      </button>
                      <span
                        style={{
                          minWidth: "20px",
                          textAlign: "center",
                          fontSize: "0.86rem",
                          fontWeight: 700,
                        }}
                      >
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label={`Increase ${line.name}`}
                        disabled={line.quantity >= line.maxStock}
                        onClick={() => onUpdateQty(line.key, 1)}
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveLine(line.key)}
                      aria-label={`Remove ${line.name}`}
                      style={{
                        border: "none",
                        background: "transparent",
                        color: "var(--ink-muted)",
                        cursor: "pointer",
                        padding: "0.25rem",
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              <form
                id="pickup-checkout-form"
                onSubmit={handleCheckout}
                style={{
                  marginTop: "1.25rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.85rem",
                }}
              >
                <div className="form-field">
                  <label className="form-label" htmlFor="checkout-name">
                    Your Name *
                  </label>
                  <input
                    id="checkout-name"
                    className="form-input"
                    required
                    placeholder="e.g. Priya Sharma"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="checkout-phone">
                    Phone Number *
                  </label>
                  <input
                    id="checkout-phone"
                    className="form-input"
                    required
                    placeholder="+91 98765 43210"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="checkout-slot">
                    Pickup Time at {outlet.neighborhood}
                  </label>
                  <select
                    id="checkout-slot"
                    className="form-input"
                    value={pickupSlot}
                    onChange={(e) => setPickupSlot(e.target.value)}
                  >
                    {outlet.pickupSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="checkout-notes">
                    Baker&apos;s Note (optional)
                  </label>
                  <input
                    id="checkout-notes"
                    className="form-input"
                    placeholder="Slice loaf, extra napkins, gift note..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                {errorMsg && (
                  <div className="notice-banner error">{errorMsg}</div>
                )}
              </form>
            </>
          )}
        </div>

        {cart.length > 0 && !confirmedOrder && (
          <div className="drawer-footer">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "0.86rem",
                color: "var(--ink-secondary)",
              }}
            >
              <span>Subtotal</span>
              <span>
                {outlet.currencySymbol}
                {subtotal.toFixed(2)}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "0.86rem",
                color: "var(--ink-secondary)",
                marginTop: "0.25rem",
              }}
            >
              <span>Tax ({Math.round(outlet.taxRate * 100)}%)</span>
              <span>
                {outlet.currencySymbol}
                {tax.toFixed(2)}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontWeight: 700,
                fontSize: "1.05rem",
                marginTop: "0.5rem",
                paddingTop: "0.5rem",
                borderTop: "1px solid var(--border-warm)",
              }}
            >
              <span>Total</span>
              <span>
                {outlet.currencySymbol}
                {total.toFixed(2)}
              </span>
            </div>
            <button
              id="btn-place-pickup-order"
              type="submit"
              form="pickup-checkout-form"
              className="btn-primary"
              disabled={submitting}
              style={{ width: "100%", marginTop: "0.85rem" }}
            >
              {submitting
                ? "Sending to Oven Queue..."
                : `Confirm Pickup · ${outlet.currencySymbol}${total.toFixed(
                    2
                  )}`}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
