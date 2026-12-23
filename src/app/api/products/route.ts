import { NextResponse } from "next/server";
import { bakeryDb } from "@/lib/db";
import type { ProductCategoryId } from "@/lib/schema";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      name,
      categoryId,
      price,
      unit,
      description,
      dailyLimit,
      bakeBatchTime,
      imageUrl,
    } = body;

    if (!name || !categoryId || typeof price !== "number" || price <= 0) {
      return NextResponse.json(
        { error: "Valid name, categoryId, and positive price are required." },
        { status: 400 }
      );
    }

    const limit = Math.max(1, Number(dailyLimit) || 15);
    const created = await bakeryDb.createProduct({
      name: String(name).trim(),
      categoryId: categoryId as ProductCategoryId,
      price: Number(price.toFixed(2)),
      unit: unit ? String(unit).trim() : "piece",
      description:
        description?.trim() || "Freshly baked in small batches at our outlet.",
      ingredients: ["Artisan flour", "Cultured butter", "Sea salt"],
      allergens: ["Wheat"],
      dietaryTags: ["Vegetarian"],
      imageUrl: imageUrl || "/images/sourdough-loaf.jpg",
      dailyLimit: limit,
      remainingStock: limit,
      isFeatured: false,
      isAvailable: true,
      bakeBatchTime: bakeBatchTime?.trim() || "Morning Batch",
    });

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/products error:", err);
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { productId, isAvailable, remainingStock, price, isFeatured } = body;

    if (!productId) {
      return NextResponse.json(
        { error: "productId is required." },
        { status: 400 }
      );
    }

    const updated = await bakeryDb.updateProduct(productId, {
      ...(typeof isAvailable === "boolean" ? { isAvailable } : {}),
      ...(typeof remainingStock === "number" ? { remainingStock } : {}),
      ...(typeof price === "number" && price > 0 ? { price } : {}),
      ...(typeof isFeatured === "boolean" ? { isFeatured } : {}),
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ product: updated });
  } catch (err) {
    console.error("PATCH /api/products error:", err);
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  }
}
