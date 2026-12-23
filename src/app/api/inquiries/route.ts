import { NextResponse } from "next/server";
import { bakeryDb } from "@/lib/db";
import type { InquiryStatus } from "@/lib/schema";

export async function GET() {
  try {
    const db = await bakeryDb.getAll();
    return NextResponse.json({ customInquiries: db.customInquiries });
  } catch (err) {
    console.error("GET /api/inquiries error:", err);
    return NextResponse.json(
      { error: "Failed to fetch custom inquiries" },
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
      occasion,
      servings,
      flavorPreference,
      requestedDate,
      notes,
    } = body;

    if (
      !customerName?.trim() ||
      !customerPhone?.trim() ||
      !customerEmail?.trim() ||
      !occasion?.trim() ||
      !requestedDate
    ) {
      return NextResponse.json(
        { error: "Please complete all required custom cake inquiry fields." },
        { status: 400 }
      );
    }

    const inquiry = await bakeryDb.createCustomInquiry({
      customerName,
      customerPhone,
      customerEmail,
      occasion,
      servings: Number(servings) || 12,
      flavorPreference: flavorPreference || "Seasonal Chef Recommendation",
      requestedDate,
      notes,
    });

    return NextResponse.json({ inquiry }, { status: 201 });
  } catch (err) {
    console.error("POST /api/inquiries error:", err);
    return NextResponse.json(
      { error: "Failed to submit custom cake inquiry" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { inquiryId, status } = body;
    const valid: InquiryStatus[] = ["new", "reviewed", "quoted", "confirmed"];
    if (!inquiryId || !valid.includes(status)) {
      return NextResponse.json(
        { error: "Valid inquiryId and status are required." },
        { status: 400 }
      );
    }
    const updated = await bakeryDb.updateInquiryStatus(inquiryId, status);
    if (!updated) {
      return NextResponse.json(
        { error: "Inquiry not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ inquiry: updated });
  } catch (err) {
    console.error("PATCH /api/inquiries error:", err);
    return NextResponse.json(
      { error: "Failed to update inquiry" },
      { status: 500 }
    );
  }
}
