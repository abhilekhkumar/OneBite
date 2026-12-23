"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ClipboardList,
  Package,
  Sparkles,
  Layers,
  Plus,
} from "lucide-react";
import type { BakeryFeatureFlags } from "@/config/features";
import type {
  Category,
  CustomOrderInquiry,
  InquiryStatus,
  Order,
  OrderStatus,
  OutletProfile,
  Product,
  ProductCategoryId,
} from "@/lib/schema";

interface OutletManagerProps {
  schemaVersion: string;
  features: BakeryFeatureFlags;
  outlet: OutletProfile;
  categories: Category[];
  initialProducts: Product[];
  initialOrders: Order[];
  initialInquiries: CustomOrderInquiry[];
}

type AdminTab = "orders" | "inventory" | "inquiries" | "architecture";

const ORDER_STATUS_FLOW: OrderStatus[] = [
  "pending",
  "preparing",
  "ready",
  "picked_up",
];

export function OutletManager({
  schemaVersion,
  features,
  outlet,
  categories,
  initialProducts,
  initialOrders,
  initialInquiries,
}: OutletManagerProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("orders");
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [inquiries, setInquiries] =
    useState<CustomOrderInquiry[]>(initialInquiries);

  // Add Product Form
  const [newName, setNewName] = useState("");
  const [newCat, setNewCat] = useState<ProductCategoryId>("pastry");
  const [newPrice, setNewPrice] = useState("6.50");
  const [newUnit, setNewUnit] = useState("piece");
  const [newLimit, setNewLimit] = useState("15");
  const [newBatch, setNewBatch] = useState("11:30 AM");
  const [newDesc, setNewDesc] = useState("");
  const [addingProduct, setAddingProduct] = useState(false);

  async function updateOrderStatus(orderId: string, status: OrderStatus) {
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    if (res.ok) {
      const data = await res.json();
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? data.order : o))
      );
    }
  }

  async function patchProduct(
    productId: string,
    patch: { isAvailable?: boolean; remainingStock?: number }
  ) {
    const res = await fetch("/api/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, ...patch }),
    });
    if (res.ok) {
      const data = await res.json();
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? data.product : p))
      );
    }
  }

  async function updateInquiryStatus(
    inquiryId: string,
    status: InquiryStatus
  ) {
    const res = await fetch("/api/inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inquiryId, status }),
    });
    if (res.ok) {
      const data = await res.json();
      setInquiries((prev) =>
        prev.map((i) => (i.id === inquiryId ? data.inquiry : i))
      );
    }
  }

  async function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    setAddingProduct(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          categoryId: newCat,
          price: Number(newPrice),
          unit: newUnit,
          dailyLimit: Number(newLimit),
          bakeBatchTime: newBatch,
          description: newDesc,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setProducts((prev) => [...prev, data.product]);
        setNewName("");
        setNewDesc("");
      }
    } finally {
      setAddingProduct(false);
    }
  }

  return (
    <div>
      <header className="site-header">
        <div className="container header-inner">
          <div className="brand-lockup">
            <div>
              <div className="brand-name">{outlet.name} · Outlet Manager</div>
              <div className="brand-sub">
                Single-Outlet Operations &amp; Schema Console (v{schemaVersion})
              </div>
            </div>
          </div>
          <Link href="/" className="icon-btn" id="btn-back-to-storefront">
            <ArrowLeft size={16} />
            <span>Back to Storefront</span>
          </Link>
        </div>
      </header>

      <main className="container section">
        <h1 className="section-title" style={{ marginBottom: "0.35rem" }}>
          Bakehouse Operations
        </h1>
        <p className="section-subtitle" style={{ marginBottom: "1.5rem" }}>
          Manage today&apos;s pickup queue, counter stock, custom cake requests,
          and modular feature flags.
        </p>

        <div className="admin-tabs" role="tablist">
          <button
            id="tab-orders"
            type="button"
            className={`filter-pill ${activeTab === "orders" ? "active" : ""}`}
            onClick={() => setActiveTab("orders")}
          >
            <ClipboardList
              size={14}
              style={{ display: "inline", marginRight: "0.35rem" }}
            />
            Pickup Orders ({orders.length})
          </button>
          <button
            id="tab-inventory"
            type="button"
            className={`filter-pill ${
              activeTab === "inventory" ? "active" : ""
            }`}
            onClick={() => setActiveTab("inventory")}
          >
            <Package
              size={14}
              style={{ display: "inline", marginRight: "0.35rem" }}
            />
            Menu &amp; Stock ({products.length})
          </button>
          <button
            id="tab-inquiries"
            type="button"
            className={`filter-pill ${
              activeTab === "inquiries" ? "active" : ""
            }`}
            onClick={() => setActiveTab("inquiries")}
          >
            <Sparkles
              size={14}
              style={{ display: "inline", marginRight: "0.35rem" }}
            />
            Custom Cakes ({inquiries.length})
          </button>
          <button
            id="tab-architecture"
            type="button"
            className={`filter-pill ${
              activeTab === "architecture" ? "active" : ""
            }`}
            onClick={() => setActiveTab("architecture")}
          >
            <Layers
              size={14}
              style={{ display: "inline", marginRight: "0.35rem" }}
            />
            Features &amp; Schema
          </button>
        </div>

        {activeTab === "orders" && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Pickup Slot</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong>{order.orderNumber}</strong>
                    </td>
                    <td>
                      <div>{order.customerName}</div>
                      <div
                        style={{
                          fontSize: "0.78rem",
                          color: "var(--ink-muted)",
                        }}
                      >
                        {order.customerPhone}
                      </div>
                    </td>
                    <td>{order.pickupSlot}</td>
                    <td>
                      {order.items.map((item, idx) => (
                        <div key={idx}>
                          {item.quantity}× {item.productName}
                          {item.variantLabel ? ` (${item.variantLabel})` : ""}
                        </div>
                      ))}
                      {order.notes && (
                        <div
                          style={{
                            fontSize: "0.78rem",
                            color: "var(--crust-amber)",
                            marginTop: "0.2rem",
                          }}
                        >
                          Note: {order.notes}
                        </div>
                      )}
                    </td>
                    <td>
                      <strong>
                        {outlet.currencySymbol}
                        {order.total.toFixed(2)}
                      </strong>
                    </td>
                    <td>
                      <select
                        className="form-input"
                        style={{ padding: "0.4rem 0.6rem", minWidth: "130px" }}
                        value={order.status}
                        onChange={(e) =>
                          updateOrderStatus(
                            order.id,
                            e.target.value as OrderStatus
                          )
                        }
                      >
                        {ORDER_STATUS_FLOW.map((st) => (
                          <option key={st} value={st}>
                            {st.replace("_", " ").toUpperCase()}
                          </option>
                        ))}
                        <option value="cancelled">CANCELLED</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "inventory" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Batch</th>
                    <th>Price</th>
                    <th>Remaining Stock</th>
                    <th>Availability</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((prod) => (
                    <tr key={prod.id}>
                      <td>
                        <strong>{prod.name}</strong>
                        <div
                          style={{
                            fontSize: "0.78rem",
                            color: "var(--ink-muted)",
                          }}
                        >
                          {prod.unit}
                        </div>
                      </td>
                      <td>{prod.bakeBatchTime}</td>
                      <td>
                        {outlet.currencySymbol}
                        {prod.price.toFixed(2)}
                      </td>
                      <td>
                        <div className="qty-stepper">
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() =>
                              patchProduct(prod.id, {
                                remainingStock: Math.max(
                                  0,
                                  prod.remainingStock - 1
                                ),
                              })
                            }
                          >
                            -
                          </button>
                          <span style={{ minWidth: "24px", textAlign: "center" }}>
                            {prod.remainingStock}
                          </span>
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() =>
                              patchProduct(prod.id, {
                                remainingStock: prod.remainingStock + 1,
                                isAvailable: true,
                              })
                            }
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`filter-pill ${
                            prod.isAvailable ? "active" : ""
                          }`}
                          onClick={() =>
                            patchProduct(prod.id, {
                              isAvailable: !prod.isAvailable,
                            })
                          }
                        >
                          {prod.isAvailable ? "In Stock" : "Sold Out"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="panel-card">
              <h2 className="section-title" style={{ fontSize: "1.55rem" }}>
                Add Seasonal Bake to Menu
              </h2>
              <form onSubmit={handleAddProduct} className="form-grid">
                <div className="form-field">
                  <label className="form-label" htmlFor="new-prod-name">
                    Product Name *
                  </label>
                  <input
                    id="new-prod-name"
                    className="form-input"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Pistachio Kouign-Amann"
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="new-prod-cat">
                    Category
                  </label>
                  <select
                    id="new-prod-cat"
                    className="form-input"
                    value={newCat}
                    onChange={(e) =>
                      setNewCat(e.target.value as ProductCategoryId)
                    }
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="new-prod-price">
                    Price ({outlet.currencySymbol}) *
                  </label>
                  <input
                    id="new-prod-price"
                    type="number"
                    step="0.25"
                    min="0.5"
                    className="form-input"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="new-prod-limit">
                    Daily Batch Quantity
                  </label>
                  <input
                    id="new-prod-limit"
                    type="number"
                    min="1"
                    className="form-input"
                    value={newLimit}
                    onChange={(e) => setNewLimit(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="new-prod-unit">
                    Unit Label
                  </label>
                  <input
                    id="new-prod-unit"
                    className="form-input"
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="new-prod-batch">
                    Bake Batch Time
                  </label>
                  <input
                    id="new-prod-batch"
                    className="form-input"
                    value={newBatch}
                    onChange={(e) => setNewBatch(e.target.value)}
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label" htmlFor="new-prod-desc">
                    Description
                  </label>
                  <input
                    id="new-prod-desc"
                    className="form-input"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Caramelized laminated pastry with roasted Sicilian pistachio cream."
                  />
                </div>
                <div className="form-field full">
                  <button
                    id="btn-add-product"
                    type="submit"
                    className="btn-primary"
                    disabled={addingProduct}
                    style={{ alignSelf: "flex-start" }}
                  >
                    <Plus size={16} />
                    <span>
                      {addingProduct ? "Adding..." : "Add Item to Menu"}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {activeTab === "inquiries" && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Occasion &amp; Date</th>
                  <th>Flavor &amp; Servings</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {inquiries.map((inq) => (
                  <tr key={inq.id}>
                    <td>
                      <strong>{inq.customerName}</strong>
                      <div
                        style={{
                          fontSize: "0.78rem",
                          color: "var(--ink-muted)",
                        }}
                      >
                        {inq.customerPhone} · {inq.customerEmail}
                      </div>
                    </td>
                    <td>
                      <div>{inq.occasion}</div>
                      <div
                        style={{
                          fontSize: "0.78rem",
                          color: "var(--ink-muted)",
                        }}
                      >
                        Pickup: {inq.requestedDate}
                      </div>
                    </td>
                    <td>
                      <div>
                        {inq.flavorPreference} ({inq.servings} servings)
                      </div>
                      {inq.notes && (
                        <div
                          style={{
                            fontSize: "0.78rem",
                            color: "var(--ink-secondary)",
                          }}
                        >
                          {inq.notes}
                        </div>
                      )}
                    </td>
                    <td>
                      <select
                        className="form-input"
                        style={{ padding: "0.4rem 0.6rem" }}
                        value={inq.status}
                        onChange={(e) =>
                          updateInquiryStatus(
                            inq.id,
                            e.target.value as InquiryStatus
                          )
                        }
                      >
                        <option value="new">NEW</option>
                        <option value="reviewed">REVIEWED</option>
                        <option value="quoted">QUOTED</option>
                        <option value="confirmed">CONFIRMED</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === "architecture" && (
          <div className="panel-card">
            <h2 className="section-title" style={{ fontSize: "1.65rem" }}>
              Modular Architecture &amp; Upgrade Readiness
            </h2>
            <p className="section-subtitle">
              Schema version <strong>{schemaVersion}</strong> · Configured in{" "}
              <code>src/config/features.ts</code> and{" "}
              <code>src/lib/schema.ts</code>.
            </p>
            <div className="schedule-list">
              {Object.entries(features).map(([flag, enabled]) => (
                <div key={flag} className="schedule-row">
                  <div>
                    <div style={{ fontWeight: 700 }}>{flag}</div>
                    <div
                      style={{
                        fontSize: "0.82rem",
                        color: "var(--ink-muted)",
                      }}
                    >
                      {enabled
                        ? "Active in current single-outlet build"
                        : "Ready to enable as a future feature module"}
                    </div>
                  </div>
                  <span
                    className={`batch-status-pill ${
                      enabled ? "upcoming" : "completed"
                    }`}
                  >
                    {enabled ? "ENABLED" : "PLUG-IN READY"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
