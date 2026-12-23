import { NextResponse } from "next/server";
import { bakeryDb } from "@/lib/db";
import type { OrderStatus } from "@/lib/schema";

export async function GET() {
  try {
    const db = await bakeryDb.getAll();
    return NextResponse.json({ orders: db.orders });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      customerName,
      customerPhone,
      customerEmail,
      pickupSlot,
      notes,
      items,
    } = body;

    if (!customerName?.trim() || !customerPhone?.trim() || !pickupSlot) {
      return NextResponse.json(
        { error: "Name, phone number, and pickup slot are required." },
        { status: 400 }
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Please add at least one item to your order." },
        { status: 400 }
      );
    }

    const result = await bakeryDb.createOrder({
      customerName,
      customerPhone,
      customerEmail,
      pickupSlot,
      notes,
      items,
    });

    if (result.error || !result.order) {
      return NextResponse.json(
        { error: result.error || "Unable to place order" },
        { status: 409 }
      );
    }

    return NextResponse.json({ order: result.order }, { status: 201 });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json(
      { error: "Failed to submit order" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { orderId, status } = body;

    const validStatuses: OrderStatus[] = [
      "pending",
      "preparing",
      "ready",
      "picked_up",
      "cancelled",
    ];
    if (!orderId || !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Valid orderId and status are required." },
        { status: 400 }
      );
    }

    const updated = await bakeryDb.updateOrderStatus(orderId, status);
    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({ order: updated });
  } catch (err) {
    console.error("PATCH /api/orders error:", err);
    return NextResponse.json(
      { error: "Failed to update order status" },
      { status: 500 }
    );
  }
}
