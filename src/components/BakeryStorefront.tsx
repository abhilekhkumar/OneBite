"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Croissant,
  ShoppingBag,
  Menu,
  X,
  Search,
  Clock,
  MapPin,
  Phone,
  Mail,
  Plus,
  Sparkles,
  SlidersHorizontal,
} from "lucide-react";
import type { BakeryFeatureFlags } from "@/config/features";
import type {
  Category,
  DietaryTag,
  Order,
  OutletProfile,
  Product,
  ProductCategoryId,
  ProductVariant,
} from "@/lib/schema";
import { ProductModal } from "./ProductModal";
import { CartDrawer, type CartLine } from "./CartDrawer";

interface BakeryStorefrontProps {
  initialOutlet: OutletProfile;
  initialCategories: Category[];
  initialProducts: Product[];
  features: BakeryFeatureFlags;
}

const DIETARY_OPTIONS: Array<"ALL" | DietaryTag> = [
  "ALL",
  "Vegan",
  "Vegetarian",
  "Nut-Free",
  "Whole Grain",
];

export function BakeryStorefront({
  initialOutlet,
  initialCategories,
  initialProducts,
  features,
}: BakeryStorefrontProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [activeCategory, setActiveCategory] = useState<
    "all" | ProductCategoryId
  >("all");
  const [dietFilter, setDietFilter] = useState<"ALL" | DietaryTag>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);

  // Custom Cake Inquiry State
  const [inqName, setInqName] = useState("");
  const [inqPhone, setInqPhone] = useState("");
  const [inqEmail, setInqEmail] = useState("");
  const [inqOccasion, setInqOccasion] = useState("");
  const [inqServings, setInqServings] = useState(12);
  const [inqFlavor, setInqFlavor] = useState("");
  const [inqDate, setInqDate] = useState("");
  const [inqNotes, setInqNotes] = useState("");
  const [inqStatus, setInqStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [inqSubmitting, setInqSubmitting] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (activeCategory !== "all" && p.categoryId !== activeCategory) {
        return false;
      }
      if (dietFilter !== "ALL" && !p.dietaryTags.includes(dietFilter)) {
        return false;
      }
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [products, activeCategory, dietFilter, searchQuery]);

  const totalBagItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  function addToCart(
    product: Product,
    quantity = 1,
    variant?: ProductVariant
  ) {
    const chosenVariant = variant ?? product.variants?.[0];
    const key = `${product.id}::${chosenVariant?.id ?? "default"}`;
    const unitPrice = Number(
      (product.price + (chosenVariant?.priceDelta ?? 0)).toFixed(2)
    );

    setCart((prev) => {
      const existing = prev.find((line) => line.key === key);
      if (existing) {
        return prev.map((line) =>
          line.key === key
            ? {
                ...line,
                quantity: Math.min(
                  product.remainingStock,
                  line.quantity + quantity
                ),
              }
            : line
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          variantLabel: chosenVariant?.label,
          unitPrice,
          quantity: Math.min(product.remainingStock, quantity),
          maxStock: product.remainingStock,
        },
      ];
    });
    setCartOpen(true);
  }

  function updateCartQty(key: string, delta: number) {
    setCart((prev) =>
      prev
        .map((line) =>
          line.key === key
            ? {
                ...line,
                quantity: Math.min(line.maxStock, line.quantity + delta),
              }
            : line
        )
        .filter((line) => line.quantity > 0)
    );
  }

  function removeCartLine(key: string) {
    setCart((prev) => prev.filter((line) => line.key !== key));
  }

  async function refreshProductsFromServer() {
    try {
      const res = await fetch("/api/bakery");
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products);
      }
    } catch {
      // keep existing state on transient error
    }
  }

  function handleOrderSuccess(_order: Order) {
    setCart([]);
    void refreshProductsFromServer();
  }

  async function handleInquirySubmit(e: React.FormEvent) {
    e.preventDefault();
    setInqStatus(null);
    setInqSubmitting(true);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: inqName,
          customerPhone: inqPhone,
          customerEmail: inqEmail,
          occasion: inqOccasion,
          servings: inqServings,
          flavorPreference: inqFlavor,
          requestedDate: inqDate,
          notes: inqNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setInqStatus({
          type: "error",
          text: data.error || "Failed to send inquiry.",
        });
        return;
      }

      setInqStatus({
        type: "success",
        text: "Custom cake request received! Our head baker will reach out within 24 hours.",
      });
      setInqName("");
      setInqPhone("");
      setInqEmail("");
      setInqOccasion("");
      setInqFlavor("");
      setInqDate("");
      setInqNotes("");
    } catch {
      setInqStatus({
        type: "error",
        text: "Network error submitting custom cake inquiry.",
      });
    } finally {
      setInqSubmitting(false);
    }
  }

  return (
    <div>
      {/* Sticky Header */}
      <header className="site-header">
        <div className="container header-inner">
          <Link href="/" className="brand-lockup" id="nav-brand-home">
            <span className="brand-mark" aria-hidden="true">
              <Croissant size={20} />
            </span>
            <div>
              <div className="brand-name">{initialOutlet.name}</div>
              <div className="brand-sub">
                <span className="status-dot" />
                <span>
                  {initialOutlet.isOpenNow ? "Open Today" : "Closed"} ·{" "}
                  {initialOutlet.neighborhood}
                </span>
              </div>
            </div>
          </Link>

          <nav className="nav-links" aria-label="Primary Navigation">
            <a href="#menu">Fresh Menu</a>
            {features.enableBakeSchedule && (
              <a href="#bake-schedule">Today&apos;s Bake</a>
            )}
            {features.enableCustomCakeInquiries && (
              <a href="#custom-cakes">Custom Cakes</a>
            )}
            {features.enableOutletManager && (
              <Link href="/admin" id="nav-outlet-manager">
                Outlet Manager
              </Link>
            )}
          </nav>

          <div className="header-actions">
            {features.enablePickupOrdering && (
              <button
                id="btn-open-cart"
                type="button"
                className="icon-btn cart-btn"
                onClick={() => setCartOpen(true)}
              >
                <ShoppingBag size={17} />
                <span>Bag</span>
                <span className="cart-badge">{totalBagItems}</span>
              </button>
            )}

            <button
              id="btn-mobile-menu"
              type="button"
              className="icon-btn mobile-menu-btn"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="mobile-drawer">
            <a href="#menu" onClick={() => setMobileMenuOpen(false)}>
              Fresh Menu
            </a>
            {features.enableBakeSchedule && (
              <a href="#bake-schedule" onClick={() => setMobileMenuOpen(false)}>
                Today&apos;s Bake Schedule
              </a>
            )}
            {features.enableCustomCakeInquiries && (
              <a href="#custom-cakes" onClick={() => setMobileMenuOpen(false)}>
                Custom Cakes &amp; Catering
              </a>
            )}
            {features.enableOutletManager && (
              <Link href="/admin" onClick={() => setMobileMenuOpen(false)}>
                Outlet Manager
              </Link>
            )}
          </div>
        )}
      </header>

      <main>
        {/* Hero Section */}
        <section className="hero-section">
          <div className="container">
            <div className="hero-card">
              <div className="hero-content">
                <div className="hero-kicker">
                  Single-Outlet Neighborhood Bakehouse
                </div>
                <h1 className="hero-title">
                  Slow-fermented loaves &amp; warm morning pastry.
                </h1>
                <p className="hero-copy">{initialOutlet.story}</p>
                <div className="hero-actions">
                  <a href="#menu" className="btn-primary" id="hero-cta-menu">
                    Explore Today&apos;s Bake
                  </a>
                  {features.enableCustomCakeInquiries && (
                    <a
                      href="#custom-cakes"
                      className="btn-secondary"
                      id="hero-cta-custom"
                    >
                      Custom Cake Inquiry
                    </a>
                  )}
                </div>
                <div className="hero-meta-row">
                  <span className="hero-meta-item">
                    <Clock size={15} /> {initialOutlet.hoursSummary}
                  </span>
                  <span className="hero-meta-item">
                    <MapPin size={15} /> {initialOutlet.address}
                  </span>
                </div>
              </div>

              <div className="hero-media">
                <img
                  src="/images/hero-bakery.jpg"
                  alt="Artisan sourdough loaves and flaky golden croissants on the counter at Hearth & Crumb"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Product Showcase & Filters */}
        {features.enableProductCatalog && (
          <section className="section" id="menu">
            <div className="container">
              <div className="section-head">
                <div>
                  <h2 className="section-title">Today&apos;s Counter Menu</h2>
                  <p className="section-subtitle">
                    Small-batch quantities updated live from our{" "}
                    {initialOutlet.neighborhood} ovens.
                  </p>
                </div>
              </div>

              <div className="controls-bar">
                <div
                  className="category-pills"
                  role="tablist"
                  aria-label="Product Categories"
                >
                  <button
                    id="cat-all"
                    type="button"
                    className={`filter-pill ${
                      activeCategory === "all" ? "active" : ""
                    }`}
                    onClick={() => setActiveCategory("all")}
                  >
                    All Bakes
                  </button>
                  {initialCategories.map((cat) => (
                    <button
                      key={cat.id}
                      id={`cat-${cat.id}`}
                      type="button"
                      className={`filter-pill ${
                        activeCategory === cat.id ? "active" : ""
                      }`}
                      onClick={() => setActiveCategory(cat.id)}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>

                <div className="search-diet-row">
                  <div className="search-wrap">
                    <Search size={16} className="search-icon" />
                    <input
                      id="menu-search-input"
                      type="search"
                      className="search-input"
                      placeholder="Search sourdough, croissants, tarts..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <SlidersHorizontal
                      size={15}
                      style={{ color: "var(--ink-muted)" }}
                    />
                    <select
                      id="dietary-filter-select"
                      className="diet-select"
                      aria-label="Filter by dietary preference"
                      value={dietFilter}
                      onChange={(e) =>
                        setDietFilter(e.target.value as "ALL" | DietaryTag)
                      }
                    >
                      {DIETARY_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt === "ALL" ? "All Dietary Tags" : opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {filteredProducts.length === 0 ? (
                <div
                  className="panel-card"
                  style={{ textAlign: "center", padding: "3rem 1.5rem" }}
                >
                  <p style={{ margin: 0, fontWeight: 600 }}>
                    No baked goods match your current filter.
                  </p>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ marginTop: "1rem" }}
                    onClick={() => {
                      setActiveCategory("all");
                      setDietFilter("ALL");
                      setSearchQuery("");
                    }}
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="product-grid">
                  {filteredProducts.map((product) => {
                    const soldOut =
                      !product.isAvailable || product.remainingStock <= 0;
                    const lowStock =
                      !soldOut && product.remainingStock <= 6;

                    return (
                      <article key={product.id} className="product-card">
                        <button
                          type="button"
                          className="product-thumb-btn"
                          onClick={() => setSelectedProduct(product)}
                          aria-label={`View details for ${product.name}`}
                        >
                          <img src={product.imageUrl} alt={product.name} />
                          <span
                            className={`stock-badge ${
                              soldOut ? "out" : lowStock ? "low" : ""
                            }`}
                          >
                            {soldOut
                              ? "Sold Out"
                              : `${product.remainingStock} left today`}
                          </span>
                          <span className="batch-badge">
                            {product.bakeBatchTime}
                          </span>
                        </button>

                        <div className="product-body">
                          <div className="product-top-row">
                            <div>
                              <h3 className="product-name">{product.name}</h3>
                              <div className="product-unit">{product.unit}</div>
                            </div>
                            <div className="product-price">
                              {initialOutlet.currencySymbol}
                              {product.price.toFixed(2)}
                            </div>
                          </div>

                          <p className="product-desc">{product.description}</p>

                          <div className="tag-row">
                            {product.dietaryTags.map((tag) => (
                              <span key={tag} className="diet-tag">
                                {tag}
                              </span>
                            ))}
                          </div>

                          <div className="product-footer">
                            <button
                              id={`btn-add-${product.id}`}
                              type="button"
                              disabled={soldOut || !features.enablePickupOrdering}
                              className="btn-add"
                              onClick={() => addToCart(product, 1)}
                            >
                              <Plus size={15} />
                              <span>{soldOut ? "Sold Out" : "Add to Bag"}</span>
                            </button>
                            <button
                              id={`btn-details-${product.id}`}
                              type="button"
                              className="btn-details"
                              onClick={() => setSelectedProduct(product)}
                            >
                              Details
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Today's Bake Schedule + Single Outlet Card */}
        {features.enableBakeSchedule && (
          <section className="section" id="bake-schedule">
            <div className="container">
              <div className="two-col-grid">
                <div className="panel-card">
                  <h2 className="section-title" style={{ fontSize: "1.85rem" }}>
                    Today&apos;s Oven Schedule
                  </h2>
                  <p className="section-subtitle">
                    Timed batches so your bread and pastry are always at peak
                    crust.
                  </p>
                  <div className="schedule-list">
                    {initialOutlet.bakeSchedule.map((batch) => (
                      <div key={batch.id} className="schedule-row">
                        <div>
                          <div className="schedule-time">{batch.time}</div>
                          <h3 className="schedule-title">{batch.title}</h3>
                          <p className="schedule-items">
                            {batch.items.join(" · ")}
                          </p>
                        </div>
                        <span className={`batch-status-pill ${batch.status}`}>
                          {batch.status === "completed"
                            ? "Out of Oven"
                            : batch.status === "baking_now"
                            ? "Baking Now"
                            : "Upcoming"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="panel-card">
                  <h2 className="section-title" style={{ fontSize: "1.85rem" }}>
                    Visit Our Bakehouse
                  </h2>
                  <p className="section-subtitle">
                    Single-outlet pickup counter &amp; espresso bar.
                  </p>
                  <div className="outlet-details-list">
                    <div className="outlet-detail-item">
                      <MapPin
                        size={18}
                        style={{ color: "var(--crust-amber)", flexShrink: 0 }}
                      />
                      <div>
                        <strong>Address:</strong> {initialOutlet.address} (
                        {initialOutlet.neighborhood})
                      </div>
                    </div>
                    <div className="outlet-detail-item">
                      <Clock
                        size={18}
                        style={{ color: "var(--crust-amber)", flexShrink: 0 }}
                      />
                      <div>
                        <strong>Hours:</strong> {initialOutlet.hoursSummary}
                        <div style={{ fontSize: "0.82rem", marginTop: "0.2rem" }}>
                          Pickup orders ready in ~
                          {initialOutlet.pickupLeadMinutes} mins or at your
                          chosen slot.
                        </div>
                      </div>
                    </div>
                    <div className="outlet-detail-item">
                      <Phone
                        size={18}
                        style={{ color: "var(--crust-amber)", flexShrink: 0 }}
                      />
                      <div>
                        <strong>Phone:</strong> {initialOutlet.phone}
                      </div>
                    </div>
                    <div className="outlet-detail-item">
                      <Mail
                        size={18}
                        style={{ color: "var(--crust-amber)", flexShrink: 0 }}
                      />
                      <div>
                        <strong>Email:</strong> {initialOutlet.email}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Custom Cakes & Catering Inquiry */}
        {features.enableCustomCakeInquiries && (
          <section className="section" id="custom-cakes">
            <div className="container">
              <div className="panel-card">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    color: "var(--crust-amber)",
                    fontSize: "0.8rem",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                  }}
                >
                  <Sparkles size={15} /> Made to Order (48h Notice)
                </div>
                <h2
                  className="section-title"
                  style={{ fontSize: "1.9rem", marginTop: "0.35rem" }}
                >
                  Custom Celebration Cakes &amp; Pastry Boxes
                </h2>
                <p className="section-subtitle">
                  Request a bespoke layer cake or morning croissant box for
                  birthdays, team breakfasts, or dinner parties.
                </p>

                <form
                  id="custom-cake-inquiry-form"
                  onSubmit={handleInquirySubmit}
                  className="form-grid"
                >
                  <div className="form-field">
                    <label className="form-label" htmlFor="inq-name">
                      Your Name *
                    </label>
                    <input
                      id="inq-name"
                      className="form-input"
                      required
                      value={inqName}
                      onChange={(e) => setInqName(e.target.value)}
                      placeholder="Full name"
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label" htmlFor="inq-phone">
                      Phone *
                    </label>
                    <input
                      id="inq-phone"
                      className="form-input"
                      required
                      value={inqPhone}
                      onChange={(e) => setInqPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label" htmlFor="inq-email">
                      Email *
                    </label>
                    <input
                      id="inq-email"
                      type="email"
                      className="form-input"
                      required
                      value={inqEmail}
                      onChange={(e) => setInqEmail(e.target.value)}
                      placeholder="you@example.com"
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label" htmlFor="inq-occasion">
                      Occasion *
                    </label>
                    <input
                      id="inq-occasion"
                      className="form-input"
                      required
                      value={inqOccasion}
                      onChange={(e) => setInqOccasion(e.target.value)}
                      placeholder="Birthday, Anniversary, Office Brunch..."
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label" htmlFor="inq-servings">
                      Estimated Servings
                    </label>
                    <input
                      id="inq-servings"
                      type="number"
                      min={4}
                      max={150}
                      className="form-input"
                      value={inqServings}
                      onChange={(e) => setInqServings(Number(e.target.value))}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label" htmlFor="inq-date">
                      Pickup Date *
                    </label>
                    <input
                      id="inq-date"
                      type="date"
                      className="form-input"
                      required
                      value={inqDate}
                      onChange={(e) => setInqDate(e.target.value)}
                    />
                  </div>
                  <div className="form-field full">
                    <label className="form-label" htmlFor="inq-flavor">
                      Preferred Flavors / Style
                    </label>
                    <input
                      id="inq-flavor"
                      className="form-input"
                      value={inqFlavor}
                      onChange={(e) => setInqFlavor(e.target.value)}
                      placeholder="e.g. Dark Chocolate Espresso, Vanilla Berry, Pistachio Cardamom"
                    />
                  </div>
                  <div className="form-field full">
                    <label className="form-label" htmlFor="inq-notes">
                      Dietary Needs or Message on Cake
                    </label>
                    <textarea
                      id="inq-notes"
                      rows={3}
                      className="form-textarea"
                      value={inqNotes}
                      onChange={(e) => setInqNotes(e.target.value)}
                      placeholder="Eggless option, inscription, or delivery notes..."
                    />
                  </div>

                  {inqStatus && (
                    <div
                      className={`form-field full notice-banner ${inqStatus.type}`}
                    >
                      {inqStatus.text}
                    </div>
                  )}

                  <div className="form-field full">
                    <button
                      id="btn-submit-inquiry"
                      type="submit"
                      className="btn-primary"
                      disabled={inqSubmitting}
                      style={{ alignSelf: "flex-start" }}
                    >
                      {inqSubmitting
                        ? "Sending Inquiry..."
                        : "Request Custom Cake Quote"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong>{initialOutlet.name}</strong> · {initialOutlet.address}
          </div>
          <div style={{ display: "flex", gap: "1.25rem" }}>
            <a href="#menu">Menu</a>
            <a href="#bake-schedule">Oven Schedule</a>
            {features.enableOutletManager && (
              <Link href="/admin">Outlet Manager</Link>
            )}
          </div>
        </div>
      </footer>

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          currencySymbol={initialOutlet.currencySymbol}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={addToCart}
        />
      )}

      <CartDrawer
        isOpen={cartOpen}
        outlet={initialOutlet}
        cart={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemoveLine={removeCartLine}
        onOrderSuccess={handleOrderSuccess}
      />
    </div>
  );
}
