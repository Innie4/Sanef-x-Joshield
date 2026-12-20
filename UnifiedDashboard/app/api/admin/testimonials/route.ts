import { NextResponse } from "next/server";
import { db } from "@/lib/data-store";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { JOSSY_ORG_UUID, orgIdToUuid, uuidToOrgId } from "@/lib/supabase-helpers";

function mapTestimonialRow(row: any) {
  return {
    id: row.id,
    organizationId: uuidToOrgId(row.organization_id),
    refId: `JS-TST-${String(row.id).slice(0, 4).toUpperCase()}`,
    clientName: row.client_name,
    organisation: row.client_title || "Commercial Client",
    category: "Security Services",
    quote: row.quote,
    approvedDate: row.created_at ? String(row.created_at).slice(0, 10) : "2026-11-20",
    status: row.is_approved ? "Approved" : "Pending Review",
  };
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orgId = searchParams.get("organizationId") || searchParams.get("org");

  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        let query = supabase.from("testimonials").select("*").order("created_at", { ascending: false });
        if (orgId) {
          query = query.eq("organization_id", orgIdToUuid(orgId));
        }
        const { data, error } = await query;
        if (!error && data) {
          return NextResponse.json({ success: true, testimonials: data.map(mapTestimonialRow) });
        }
      }
    } catch (e) {
      console.error("Error fetching testimonials from Supabase:", e);
    }
  }

  return NextResponse.json({
    success: true,
    testimonials: db.getTestimonials(orgId || undefined),
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { data, error } = await supabase
          .from("testimonials")
          .insert({
            organization_id: JOSSY_ORG_UUID,
            client_name: body.clientName,
            client_title: body.organisation || "Commercial Client",
            quote: body.quote,
            rating: 5,
            is_approved: body.status !== "Pending Review",
          })
          .select()
          .single();

        if (!error && data) {
          return NextResponse.json({ success: true, testimonial: mapTestimonialRow(data) });
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400 });
        }
      }
    }

    const created = db.createTestimonial(body);
    return NextResponse.json({ success: true, testimonial: created });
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
        if (updates.clientName !== undefined) patch.client_name = updates.clientName;
        if (updates.organisation !== undefined) patch.client_title = updates.organisation;
        if (updates.quote !== undefined) patch.quote = updates.quote;
        if (updates.status !== undefined) patch.is_approved = updates.status === "Approved";

        const { data, error } = await supabase
          .from("testimonials")
          .update(patch)
          .eq("id", id)
          .select()
          .single();

        if (!error && data) {
          return NextResponse.json({ success: true, testimonial: mapTestimonialRow(data) });
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400 });
        }
      }
    }

    const updated = db.updateTestimonial(id, updates);
    return NextResponse.json({ success: true, testimonial: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "Missing testimonial id" }, { status: 400 });
    }

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { error } = await supabase.from("testimonials").delete().eq("id", id);
        if (!error) return NextResponse.json({ success: true, deleted: true });
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }
    }

    const deleted = db.deleteTestimonial(id);
    return NextResponse.json({ success: true, deleted });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
