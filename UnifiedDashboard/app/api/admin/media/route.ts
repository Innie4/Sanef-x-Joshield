import { NextResponse } from "next/server";
import { db } from "@/lib/data-store";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const org = searchParams.get("org");
  const placement = searchParams.get("placement");
  const assets = db.getMediaAssets(org || undefined, placement || undefined);
  return NextResponse.json(
    {
      success: true,
      media: assets,
      data: assets,
    },
    { headers: corsHeaders }
  );
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const created = db.createMediaAsset(body);
    return NextResponse.json(
      { success: true, asset: created, media: created, data: created },
      { headers: corsHeaders }
    );
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e.message },
      { status: 400, headers: corsHeaders }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Missing id" },
        { status: 400, headers: corsHeaders }
      );
    }
    const updated = db.updateMediaAsset(id, updates);
    return NextResponse.json(
      { success: true, asset: updated, media: updated, data: updated },
      { headers: corsHeaders }
    );
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e.message },
      { status: 400, headers: corsHeaders }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Missing id" },
        { status: 400, headers: corsHeaders }
      );
    }
    const deleted = db.deleteMediaAsset(id);
    return NextResponse.json({ success: true, deleted }, { headers: corsHeaders });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e.message },
      { status: 400, headers: corsHeaders }
    );
  }
}
