import { NextResponse } from "next/server";
import { db } from "@/lib/data-store";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, PUT, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orgId = searchParams.get("organizationId");
  return NextResponse.json({
    success: true,
    pages: db.getCMSPages(orgId || undefined),
  }, { headers: corsHeaders });
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) {
      return NextResponse.json({ success: false, error: "Missing id" }, { status: 400, headers: corsHeaders });
    }
    const updated = db.updateCMSPage(id, updates);
    return NextResponse.json({ success: true, page: updated }, { headers: corsHeaders });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 400, headers: corsHeaders });
  }
}
