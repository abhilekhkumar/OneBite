import fs from "node:fs/promises";
import path from "node:path";
import type {
  BakeryDatabase,
  CustomOrderInquiry,
  InquiryStatus,
  Order,
  OrderItem,
  OrderStatus,
  Product,
} from "./schema";
import { INITIAL_BAKERY_DATA } from "./seed";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "bakery-db.json");

/**
 * Simple in-process mutex queue so concurrent API writes never interleave.
 * In a multi-instance deployment, swap this repository for PostgreSQL / Firestore
 * while keeping all method signatures identical.
 */
let writeQueue: Promise<unknown> = Promise.resolve();

function withLock<T>(task: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(task, task);
  writeQueue = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

async function ensureDbFile(): Promise<BakeryDatabase> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(raw) as BakeryDatabase;
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(
      DB_PATH,
      JSON.stringify(INITIAL_BAKERY_DATA, null, 2),
      "utf-8"
    );
    return structuredClone(INITIAL_BAKERY_DATA);
  }
}

async function saveDb(db: BakeryDatabase): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

export const bakeryDb = {
  async getAll(): Promise<BakeryDatabase> {
    return withLock(() => ensureDbFile());
  },

  async updateProduct(
    productId: string,
    patch: Partial<
      Pick<Product, "isAvailable" | "remainingStock" | "price" | "isFeatured">
    >
  ): Promise<Product | null> {
    return withLock(async () => {
      const db = await ensureDbFile();
      const idx = db.products.findIndex((p) => p.id === productId);
      if (idx === -1) return null;

      const updated: Product = {
        ...db.products[idx],
        ...patch,
      };
      if (typeof patch.remainingStock === "number") {
        updated.remainingStock = Math.max(0, Math.floor(patch.remainingStock));
        if (updated.remainingStock === 0) {
          updated.isAvailable = false;
        }
      }
      db.products[idx] = updated;
      await saveDb(db);
      return updated;
    });
  },

  async createProduct(
    input: Omit<Product, "id" | "slug">
  ): Promise<Product> {
    return withLock(async () => {
      const db = await ensureDbFile();
      const slug = input.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const created: Product = {
        ...input,
        id: `prod-${Date.now()}`,
        slug: `${slug}-${Date.now().toString().slice(-4)}`,
      };
      db.products.push(created);
      await saveDb(db);
      return created;
    });
  },

  async createOrder(input: {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    pickupSlot: string;
    notes?: string;
    items: Array<{
      productId: string;
      variantLabel?: string;
      quantity: number;
    }>;
  }): Promise<{ order?: Order; error?: string }> {
    return withLock(async () => {
      const db = await ensureDbFile();
      if (!input.items.length) {
        return { error: "Your cart is empty." };
      }

      const resolvedItems: OrderItem[] = [];
      for (const reqItem of input.items) {
        const product = db.products.find((p) => p.id === reqItem.productId);
        if (!product) {
          return { error: `Item not found: ${reqItem.productId}` };
        }
        if (!product.isAvailable || product.remainingStock < reqItem.quantity) {
          return {
            error: `Only ${product.remainingStock} left of "${product.name}" today.`,
          };
        }

        const variant = product.variants?.find(
          (v) => v.label === reqItem.variantLabel
        );
        const unitPrice = Number(
          (product.price + (variant?.priceDelta ?? 0)).toFixed(2)
        );
        const lineTotal = Number((unitPrice * reqItem.quantity).toFixed(2));

        resolvedItems.push({
          productId: product.id,
          productName: product.name,
          variantLabel: variant?.label,
          unitPrice,
          quantity: reqItem.quantity,
          lineTotal,
        });
      }

      // Deduct stock atomically
      for (const item of resolvedItems) {
        const prod = db.products.find((p) => p.id === item.productId);
        if (prod) {
          prod.remainingStock = Math.max(0, prod.remainingStock - item.quantity);
          if (prod.remainingStock === 0) {
            prod.isAvailable = false;
          }
        }
      }

      const subtotal = Number(
        resolvedItems.reduce((sum, i) => sum + i.lineTotal, 0).toFixed(2)
      );
      const tax = Number((subtotal * db.outlet.taxRate).toFixed(2));
      const total = Number((subtotal + tax).toFixed(2));
      const now = new Date().toISOString();
      const nextNum = 1001 + db.orders.length;

      const order: Order = {
        id: `ord-${Date.now()}`,
        orderNumber: `HC-${nextNum}`,
        outletId: db.outlet.id,
        customerName: input.customerName.trim(),
        customerPhone: input.customerPhone.trim(),
        customerEmail: input.customerEmail?.trim() || undefined,
        pickupSlot: input.pickupSlot,
        notes: input.notes?.trim() || undefined,
        items: resolvedItems,
        subtotal,
        tax,
        total,
        status: "pending",
        createdAt: now,
        updatedAt: now,
      };

      db.orders.unshift(order);
      await saveDb(db);
      return { order };
    });
  },

  async updateOrderStatus(
    orderId: string,
    status: OrderStatus
  ): Promise<Order | null> {
    return withLock(async () => {
      const db = await ensureDbFile();
      const order = db.orders.find((o) => o.id === orderId);
      if (!order) return null;
      order.status = status;
      order.updatedAt = new Date().toISOString();
      await saveDb(db);
      return order;
    });
  },

  async createCustomInquiry(input: {
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    occasion: string;
    servings: number;
    flavorPreference: string;
    requestedDate: string;
    notes?: string;
  }): Promise<CustomOrderInquiry> {
    return withLock(async () => {
      const db = await ensureDbFile();
      const inquiry: CustomOrderInquiry = {
        id: `inq-${Date.now()}`,
        customerName: input.customerName.trim(),
        customerPhone: input.customerPhone.trim(),
        customerEmail: input.customerEmail.trim(),
        occasion: input.occasion.trim(),
        servings: Math.max(4, Math.floor(input.servings)),
        flavorPreference: input.flavorPreference.trim(),
        requestedDate: input.requestedDate,
        notes: input.notes?.trim() || undefined,
        status: "new",
        createdAt: new Date().toISOString(),
      };
      db.customInquiries.unshift(inquiry);
      await saveDb(db);
      return inquiry;
    });
  },

  async updateInquiryStatus(
    inquiryId: string,
    status: InquiryStatus
  ): Promise<CustomOrderInquiry | null> {
    return withLock(async () => {
      const db = await ensureDbFile();
      const inq = db.customInquiries.find((i) => i.id === inquiryId);
      if (!inq) return null;
      inq.status = status;
      await saveDb(db);
      return inq;
    });
  },
};
