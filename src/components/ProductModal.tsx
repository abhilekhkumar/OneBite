"use client";

import React, { useState } from "react";
import { X, Clock, AlertCircle, Plus, Minus } from "lucide-react";
import type { Product, ProductVariant } from "@/lib/schema";

interface ProductModalProps {
  product: Product;
  currencySymbol: string;
  onClose: () => void;
  onAddToCart: (
    product: Product,
    quantity: number,
    variant?: ProductVariant
  ) => void;
}

export function ProductModal({
  product,
  currencySymbol,
  onClose,
  onAddToCart,
}: ProductModalProps) {
  const [selectedVariant, setSelectedVariant] = useState<
    ProductVariant | undefined
  >(product.variants?.[0]);
  const [quantity, setQuantity] = useState(1);

  const unitPrice = product.price + (selectedVariant?.priceDelta ?? 0);
  const maxQty = Math.max(1, product.remainingStock);
  const soldOut = !product.isAvailable || product.remainingStock <= 0;

  return (
    <div
      className="backdrop centered"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            position: "relative",
            aspectRatio: "16 / 10",
            background: "var(--bg-warm-tint)",
          }}
        >
          <img
            src={product.imageUrl}
            alt={product.name}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <button
            id="btn-close-product-modal"
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="icon-btn"
            style={{
              position: "absolute",
              top: "1rem",
              right: "1rem",
              padding: "0.5rem",
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: "1.5rem" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: "1rem",
            }}
          >
            <div>
              <h2
                id="modal-product-title"
                style={{
                  fontFamily: "var(--font-display), Georgia, serif",
                  fontSize: "1.9rem",
                  margin: 0,
                  lineHeight: 1.15,
                }}
              >
                {product.name}
              </h2>
              <p
                style={{
                  margin: "0.25rem 0 0",
                  fontSize: "0.86rem",
                  color: "var(--ink-muted)",
                }}
              >
                {product.unit}
                {product.weightGrams ? ` · ${product.weightGrams}g` : ""}
              </p>
            </div>
            <div
              style={{
                fontSize: "1.35rem",
                fontWeight: 700,
                color: "var(--crust-amber)",
              }}
            >
              {currencySymbol}
              {unitPrice.toFixed(2)}
            </div>
          </div>

          <p style={{ marginTop: "1rem", color: "var(--ink-secondary)" }}>
            {product.description}
          </p>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.5rem",
              marginTop: "0.75rem",
            }}
          >
            <span
              className="diet-tag"
              style={{
                background: "var(--crust-soft)",
                color: "var(--crust-amber-hover)",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
              }}
            >
              <Clock size={12} /> Batch: {product.bakeBatchTime}
            </span>
            {product.dietaryTags.map((tag) => (
              <span key={tag} className="diet-tag">
                {tag}
              </span>
            ))}
          </div>

          {product.variants && product.variants.length > 0 && (
            <div style={{ marginTop: "1.25rem" }}>
              <div className="form-label" style={{ marginBottom: "0.5rem" }}>
                Choose Option
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                {product.variants.map((variant) => {
                  const active = selectedVariant?.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      id={`variant-${variant.id}`}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`filter-pill ${active ? "active" : ""}`}
                    >
                      {variant.label}
                      {variant.priceDelta > 0
                        ? ` (+${currencySymbol}${variant.priceDelta.toFixed(2)})`
                        : ""}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div
            style={{
              marginTop: "1.25rem",
              padding: "1rem",
              borderRadius: "var(--radius-md)",
              background: "var(--bg-cream)",
              border: "1px solid var(--border-warm)",
              fontSize: "0.86rem",
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: "0.3rem" }}>
              Ingredients
            </div>
            <div style={{ color: "var(--ink-secondary)" }}>
              {product.ingredients.join(", ")}
            </div>
            <div
              style={{
                marginTop: "0.6rem",
                display: "flex",
                alignItems: "center",
                gap: "0.35rem",
                color: "var(--ink-muted)",
              }}
            >
              <AlertCircle size={14} />
              <span>Allergens: {product.allergens.join(", ")}</span>
            </div>
          </div>

          <div
            style={{
              marginTop: "1.5rem",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1rem",
            }}
          >
            <div className="qty-stepper">
              <button
                id="btn-modal-qty-dec"
                type="button"
                className="qty-btn"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                <Minus size={14} />
              </button>
              <span style={{ minWidth: "24px", textAlign: "center", fontWeight: 700 }}>
                {quantity}
              </span>
              <button
                id="btn-modal-qty-inc"
                type="button"
                className="qty-btn"
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                aria-label="Increase quantity"
              >
                <Plus size={14} />
              </button>
            </div>

            <button
              id="btn-modal-add-to-cart"
              type="button"
              disabled={soldOut}
              className="btn-primary"
              style={{ flex: 1 }}
              onClick={() => {
                onAddToCart(product, quantity, selectedVariant);
                onClose();
              }}
            >
              {soldOut
                ? "Sold Out Today"
                : `Add to Pickup Bag · ${currencySymbol}${(
                    unitPrice * quantity
                  ).toFixed(2)}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
