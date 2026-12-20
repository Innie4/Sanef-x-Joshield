import { NextResponse } from "next/server";
import { db } from "@/lib/data-store";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { JOSSY_ORG_UUID, orgIdToUuid, uuidToOrgId } from "@/lib/supabase-helpers";

function mapServiceRow(row: any) {
  const pillar =
    row.category === "consultancy"
      ? "Consultancy"
      : row.category === "training"
      ? "Training"
      : "Security Services";
  return {
    id: row.id,
    organizationId: uuidToOrgId(row.organization_id),
    code: `JS-${row.category === "consultancy" ? "CON" : row.category === "training" ? "TRN" : "SEC"}-${String(row.id).slice(0, 3).toUpperCase()}`,
    pillar,
    name: row.title,
    slaStandard: row.description || "Standard Shift Protocol",
    activeClients: 8,
    status: row.is_active ? "Published" : "Draft",
  };
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orgId = searchParams.get("organizationId") || searchParams.get("org");

  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        let query = supabase.from("services").select("*").order("created_at", { ascending: false });
        if (orgId) {
          query = query.eq("organization_id", orgIdToUuid(orgId));
        }
        const { data, error } = await query;
        if (!error && data) {
          return NextResponse.json({ success: true, services: data.map(mapServiceRow) });
        }
      }
    } catch (e) {
      console.error("Error fetching services from Supabase:", e);
    }
  }

  return NextResponse.json({
    success: true,
    services: db.getServices(orgId || undefined),
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { data, error } = await supabase
          .from("services")
          .insert({
            organization_id: JOSSY_ORG_UUID,
            category:
              body.pillar === "Consultancy"
                ? "consultancy"
                : body.pillar === "Training"
                ? "training"
                : "security",
            title: body.name,
            description: body.slaStandard || body.name,
            scope: body.scope || body.slaStandard || body.name,
            is_active: body.status !== "Draft",
          })
          .select()
          .single();

        if (!error && data) {
          return NextResponse.json({ success: true, service: mapServiceRow(data) });
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400 });
        }
      }
    }

    const created = db.createService(body);
    return NextResponse.json({ success: true, service: created });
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
        if (updates.name !== undefined) patch.title = updates.name;
        if (updates.slaStandard !== undefined) patch.description = updates.slaStandard;
        if (updates.pillar !== undefined) {
          patch.category =
            updates.pillar === "Consultancy"
              ? "consultancy"
              : updates.pillar === "Training"
              ? "training"
              : "security";
        }
        if (updates.status !== undefined) patch.is_active = updates.status !== "Draft";

        const { data, error } = await supabase
          .from("services")
          .update(patch)
          .eq("id", id)
          .select()
          .single();

        if (!error && data) {
          return NextResponse.json({ success: true, service: mapServiceRow(data) });
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400 });
        }
      }
    }

    const updated = db.updateService(id, updates);
    return NextResponse.json({ success: true, service: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "Missing service id" }, { status: 400 });
    }

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { error } = await supabase.from("services").delete().eq("id", id);
        if (!error) return NextResponse.json({ success: true, deleted: true });
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }
    }

    const deleted = db.deleteService(id);
    return NextResponse.json({ success: true, deleted });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
