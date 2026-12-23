import { NextResponse } from "next/server";
import { BAKERY_FEATURES } from "@/config/features";
import { bakeryDb } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeAdmin = searchParams.get("admin") === "1";
    const db = await bakeryDb.getAll();

    return NextResponse.json({
      schemaVersion: db.schemaVersion,
      features: BAKERY_FEATURES,
      outlet: db.outlet,
      categories: [...db.categories].sort((a, b) => a.sortOrder - b.sortOrder),
      products: db.products,
      ...(includeAdmin
        ? {
            orders: db.orders,
            customInquiries: db.customInquiries,
          }
        : {}),
    });
  } catch (err) {
    console.error("GET /api/bakery error:", err);
    return NextResponse.json(
      { error: "Failed to load bakery data" },
      { status: 500 }
    );
  }
}
