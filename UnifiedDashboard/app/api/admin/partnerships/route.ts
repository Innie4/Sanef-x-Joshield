import { NextResponse } from "next/server";
import { db } from "@/lib/data-store";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { SANEF_ORG_UUID } from "@/lib/supabase-helpers";

function mapPartnershipRow(row: any) {
  return {
    id: row.id,
    organizationId: "org-sanef" as const,
    partnerName: row.name,
    partnershipPeriod: row.partnership_period || "2026 – Present",
    partnershipType: row.partnership_type || "Technical Partner",
    jointProjects: [row.profile_summary || "Community Safety Project"],
    contributions: row.contributions_summary || "Operational coordination.",
    outcomes: "Under active execution.",
    status: "Active",
    evidenceCount: 3,
  };
}

export async function GET() {
  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { data, error } = await supabase
          .from("partnerships")
          .select("*")
          .order("created_at", { ascending: false });
        if (!error && data) {
          return NextResponse.json({ success: true, partnerships: data.map(mapPartnershipRow) });
        }
      }
    } catch (e) {
      console.error("Error fetching partnerships from Supabase:", e);
    }
  }

  return NextResponse.json({
    success: true,
    partnerships: db.getSANEFPartnerships(),
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { data, error } = await supabase
          .from("partnerships")
          .insert({
            organization_id: SANEF_ORG_UUID,
            name: body.partnerName,
            partnership_type: body.partnershipType || "Technical Partner",
            partnership_period: body.partnershipPeriod || "2026 – Present",
            profile_summary: Array.isArray(body.jointProjects) ? body.jointProjects[0] : (body.jointProjects || body.contributions || "Community Safety Project"),
            contributions_summary: body.contributions || "",
          })
          .select()
          .single();

        if (!error && data) {
          return NextResponse.json({ success: true, partnership: mapPartnershipRow(data) });
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400 });
        }
      }
    }

    const created = db.createSANEFPartnership(body);
    return NextResponse.json({ success: true, partnership: created });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { id, ...updates } = await req.json();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const patch: Record<string, any> = {};
        if (updates.partnerName !== undefined) patch.name = updates.partnerName;
        if (updates.partnershipType !== undefined) patch.partnership_type = updates.partnershipType;
        if (updates.partnershipPeriod !== undefined) patch.partnership_period = updates.partnershipPeriod;
        if (updates.contributions !== undefined) patch.contributions_summary = updates.contributions;

        const { data, error } = await supabase
          .from("partnerships")
          .update(patch)
          .eq("id", id)
          .select()
          .single();

        if (!error && data) {
          return NextResponse.json({ success: true, partnership: mapPartnershipRow(data) });
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400 });
        }
      }
    }

    const updated = db.updateSANEFPartnership(id, updates);
    return NextResponse.json({ success: true, partnership: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "Missing partner id" }, { status: 400 });
    }

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { error } = await supabase.from("partnerships").delete().eq("id", id);
        if (!error) return NextResponse.json({ success: true, deleted: true });
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }
    }

    const deleted = db.deleteSANEFPartnership(id);
    return NextResponse.json({ success: true, deleted });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
