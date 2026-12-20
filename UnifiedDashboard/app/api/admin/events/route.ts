import { NextResponse } from "next/server";
import { db } from "@/lib/data-store";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { orgIdToUuid, uuidToOrgId } from "@/lib/supabase-helpers";

function mapEventRow(row: any) {
  return {
    id: row.id,
    organizationId: uuidToOrgId(row.organization_id),
    refId: `SAN-EVT-${String(row.id).slice(0, 4).toUpperCase()}`,
    title: row.title,
    date: row.event_date ? String(row.event_date).split("T")[0] : "2026-12-01",
    location: row.location,
    type: row.status === "Completed" ? "Past" : "Upcoming",
    registrations: 45,
    status: row.status || "Published",
  };
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orgId = searchParams.get("organizationId") || searchParams.get("org");

  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        let query = supabase.from("events").select("*").order("created_at", { ascending: false });
        if (orgId) {
          query = query.eq("organization_id", orgIdToUuid(orgId));
        }
        const { data, error } = await query;
        if (!error && data) {
          return NextResponse.json({ success: true, events: data.map(mapEventRow) });
        }
      }
    } catch (e) {
      console.error("Error fetching events from Supabase:", e);
    }
  }

  return NextResponse.json({
    success: true,
    events: db.getEvents(orgId || undefined),
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { data, error } = await supabase
          .from("events")
          .insert({
            organization_id: orgIdToUuid(body.organizationId || "org-sanef"),
            title: body.title,
            description: body.description || body.title,
            event_date: new Date(body.date || Date.now()).toISOString(),
            location: body.location || "Lagos, Nigeria",
            status: body.status || "Published",
          })
          .select()
          .single();

        if (!error && data) {
          return NextResponse.json({ success: true, event: mapEventRow(data) });
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400 });
        }
      }
    }

    const created = db.createEvent(body);
    return NextResponse.json({ success: true, event: created });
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
        if (updates.location !== undefined) patch.location = updates.location;
        if (updates.date !== undefined) patch.event_date = new Date(updates.date).toISOString();
        if (updates.status !== undefined) patch.status = updates.status;

        const { data, error } = await supabase
          .from("events")
          .update(patch)
          .eq("id", id)
          .select()
          .single();

        if (!error && data) {
          return NextResponse.json({ success: true, event: mapEventRow(data) });
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400 });
        }
      }
    }

    const updated = db.updateEvent(id, updates);
    return NextResponse.json({ success: true, event: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "Missing event id" }, { status: 400 });
    }

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { error } = await supabase.from("events").delete().eq("id", id);
        if (!error) return NextResponse.json({ success: true, deleted: true });
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }
    }

    const deleted = db.deleteEvent(id);
    return NextResponse.json({ success: true, deleted });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
