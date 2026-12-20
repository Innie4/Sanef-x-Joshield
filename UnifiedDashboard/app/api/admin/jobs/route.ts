import { NextResponse } from "next/server";
import { db } from "@/lib/data-store";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { orgIdToUuid, uuidToOrgId } from "@/lib/supabase-helpers";

function mapJobRow(row: any) {
  const orgId = uuidToOrgId(row.organization_id);
  const prefix = orgId === "org-sanef" ? "SAN-VAC-" : "JS-VAC-";
  return {
    id: row.id,
    organizationId: orgId,
    refId: `${prefix}${String(row.id).slice(0, 4).toUpperCase()}`,
    title: row.title,
    department: row.role_description || "Operations",
    location: row.location,
    type: "Full-Time",
    deadline: row.deadline ? String(row.deadline).split("T")[0] : "2026-12-31",
    applicantsCount: 5,
    status: row.status === "open" ? "Open" : "Closed",
  };
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orgId = searchParams.get("organizationId") || searchParams.get("org");

  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        let query = supabase.from("jobs").select("*").order("created_at", { ascending: false });
        if (orgId) {
          query = query.eq("organization_id", orgIdToUuid(orgId));
        }
        const { data, error } = await query;
        if (!error && data) {
          return NextResponse.json({ success: true, vacancies: data.map(mapJobRow) });
        }
      }
    } catch (e) {
      console.error("Error fetching jobs from Supabase:", e);
    }
  }

  return NextResponse.json({
    success: true,
    vacancies: db.getVacancies(orgId || undefined),
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { data, error } = await supabase
          .from("jobs")
          .insert({
            organization_id: orgIdToUuid(body.organizationId || "org-jossyshield"),
            title: body.title,
            role_description: body.department || body.title,
            requirements: "Verified qualifications and clear vetting records.",
            location: body.location || "Lagos",
            deadline: body.deadline ? new Date(body.deadline).toISOString().split("T")[0] : null,
            status: body.status === "Closed" ? "closed" : "open",
          })
          .select()
          .single();

        if (!error && data) {
          return NextResponse.json({ success: true, vacancy: mapJobRow(data) });
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400 });
        }
      }
    }

    const created = db.createVacancy(body);
    return NextResponse.json({ success: true, vacancy: created });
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
        if (updates.title !== undefined) patch.title = updates.title;
        if (updates.department !== undefined) patch.role_description = updates.department;
        if (updates.location !== undefined) patch.location = updates.location;
        if (updates.deadline !== undefined) patch.deadline = updates.deadline ? new Date(updates.deadline).toISOString().split("T")[0] : null;
        if (updates.status !== undefined) patch.status = updates.status === "Closed" ? "closed" : "open";

        const { data, error } = await supabase
          .from("jobs")
          .update(patch)
          .eq("id", id)
          .select()
          .single();

        if (!error && data) {
          return NextResponse.json({ success: true, vacancy: mapJobRow(data) });
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400 });
        }
      }
    }

    const updated = db.updateVacancy(id, updates);
    return NextResponse.json({ success: true, vacancy: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "Missing vacancy id" }, { status: 400 });
    }

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { error } = await supabase.from("jobs").delete().eq("id", id);
        if (!error) return NextResponse.json({ success: true, deleted: true });
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }
    }

    const deleted = db.deleteVacancy(id);
    return NextResponse.json({ success: true, deleted });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
