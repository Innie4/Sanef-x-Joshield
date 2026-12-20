import { NextResponse } from "next/server";
import { db } from "@/lib/data-store";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { SANEF_ORG_UUID } from "@/lib/supabase-helpers";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function mapDonationRow(row: any) {
  return {
    id: row.id,
    organizationId: "org-sanef" as const,
    refId: row.ref_id || `SANEF-DON-${String(row.id).slice(0, 6).toUpperCase()}`,
    donorName: row.donor_name,
    campaign: row.campaign,
    amount: row.amount,
    method: row.method || "Bank Transfer",
    date: row.donation_date || (row.created_at ? String(row.created_at).slice(0, 10) : new Date().toISOString().slice(0, 10)),
    status: row.status || "Pending",
  };
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export async function GET() {
  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { data, error } = await supabase
          .from("donations")
          .select("*")
          .order("created_at", { ascending: false });
        if (!error && data) {
          return NextResponse.json({ success: true, donations: data.map(mapDonationRow) }, { headers: corsHeaders });
        }
      }
    } catch (e) {
      console.error("Supabase GET donations error:", e);
    }
  }

  return NextResponse.json({
    success: true,
    donations: db.getDonations(),
  }, { headers: corsHeaders });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const seq = Math.floor(1000 + Math.random() * 9000);
        const amount = body.amount || body.amountFormatted || `₦${Number(body.amountNaira || 50000).toLocaleString()}`;
        const { data, error } = await supabase
          .from("donations")
          .insert({
            organization_id: SANEF_ORG_UUID,
            ref_id: body.refId || `SANEF-DON-2026-${seq}`,
            donor_name: body.donorName || "Anonymous Supporter",
            campaign: body.campaign || "Community Infrastructure Fund",
            amount,
            method: body.method || "Bank Transfer",
            donation_date: body.date || new Date().toISOString().slice(0, 10),
            status: body.status || "Verified",
          })
          .select()
          .single();

        if (!error && data) {
          return NextResponse.json({ success: true, donation: mapDonationRow(data) }, { headers: corsHeaders });
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400, headers: corsHeaders });
        }
      }
    }

    const created = db.createDonation(body);
    return NextResponse.json({ success: true, donation: created }, { headers: corsHeaders });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 400, headers: corsHeaders });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) {
      return NextResponse.json({ success: false, error: "Missing id" }, { status: 400, headers: corsHeaders });
    }

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const patch: Record<string, any> = {};
        if (updates.donorName !== undefined) patch.donor_name = updates.donorName;
        if (updates.campaign !== undefined) patch.campaign = updates.campaign;
        if (updates.amount !== undefined) patch.amount = updates.amount;
        if (updates.method !== undefined) patch.method = updates.method;
        if (updates.date !== undefined) patch.donation_date = updates.date;
        if (updates.status !== undefined) patch.status = updates.status;

        const { data, error } = await supabase
          .from("donations")
          .update(patch)
          .eq("id", id)
          .select()
          .single();

        if (!error && data) {
          return NextResponse.json({ success: true, donation: mapDonationRow(data) }, { headers: corsHeaders });
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400, headers: corsHeaders });
        }
      }
    }

    const updated = db.updateDonation(id, updates);
    return NextResponse.json({ success: true, donation: updated }, { headers: corsHeaders });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 400, headers: corsHeaders });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "Missing id" }, { status: 400, headers: corsHeaders });
    }

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { error } = await supabase.from("donations").delete().eq("id", id);
        if (!error) {
          return NextResponse.json({ success: true, deleted: true }, { headers: corsHeaders });
        }
        return NextResponse.json({ success: false, error: error.message }, { status: 400, headers: corsHeaders });
      }
    }

    const deleted = db.deleteDonation(id);
    return NextResponse.json({ success: true, deleted }, { headers: corsHeaders });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 400, headers: corsHeaders });
  }
}
