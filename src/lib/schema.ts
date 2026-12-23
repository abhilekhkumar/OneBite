/**
 * Bakery Domain Schema (v1.0.0)
 * -----------------------------
 * Designed for a single-outlet bakery with clean extension points
 * for multi-outlet, delivery, modifiers, and loyalty in future versions.
 */

export type ProductCategoryId =
  | "sourdough"
  | "viennoiserie"
  | "pastry"
  | "cakes"
  | "cafe";

export type DietaryTag = "Vegetarian" | "Vegan" | "Nut-Free" | "Whole Grain";

export type OrderStatus =
  | "pending"
  | "preparing"
  | "ready"
  | "picked_up"
  | "cancelled";

export type InquiryStatus = "new" | "reviewed" | "quoted" | "confirmed";

export interface Category {
  id: ProductCategoryId;
  name: string;
  description: string;
  sortOrder: number;
}

export interface ProductVariant {
  id: string;
  label: string;
  priceDelta: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  categoryId: ProductCategoryId;
  price: number;
  unit: string;
  weightGrams?: number;
  description: string;
  ingredients: string[];
  allergens: string[];
  dietaryTags: DietaryTag[];
  imageUrl: string;
  dailyLimit: number;
  remainingStock: number;
  isFeatured: boolean;
  isAvailable: boolean;
  bakeBatchTime: string;
  variants?: ProductVariant[];
}

export interface BakeBatch {
  id: string;
  time: string;
  title: string;
  items: string[];
  status: "completed" | "baking_now" | "upcoming";
}

export interface OutletProfile {
  id: string;
  name: string;
  tagline: string;
  story: string;
  address: string;
  neighborhood: string;
  phone: string;
  email: string;
  hoursSummary: string;
  pickupLeadMinutes: number;
  taxRate: number;
  currencySymbol: string;
  isOpenNow: boolean;
  pickupSlots: string[];
  bakeSchedule: BakeBatch[];
}

export interface OrderItem {
  productId: string;
  productName: string;
  variantLabel?: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  outletId: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  pickupSlot: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CustomOrderInquiry {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  occasion: string;
  servings: number;
  flavorPreference: string;
  requestedDate: string;
  notes?: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface BakeryDatabase {
  schemaVersion: string;
  outlet: OutletProfile;
  categories: Category[];
  products: Product[];
  orders: Order[];
  customInquiries: CustomOrderInquiry[];
}
