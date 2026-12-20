import { NextResponse } from "next/server";
import { db } from "@/lib/data-store";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { orgIdToUuid, uuidToOrgId } from "@/lib/supabase-helpers";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, PUT, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function mapPageRow(row: any) {
  return {
    id: row.id,
    organizationId: uuidToOrgId(row.organization_id),
    slug: row.slug,
    title: row.title,
    template: row.hero_headline || "Standard Page",
    status: row.status || "Published",
    lastUpdated: row.last_updated || (row.updated_at ? String(row.updated_at).slice(0, 10) : new Date().toISOString().slice(0, 10)),
    updatedBy: row.editor || "Admin Desk",
  };
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orgId = searchParams.get("organizationId") || searchParams.get("org");

  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        let query = supabase.from("pages").select("*").order("created_at", { ascending: true });
        if (orgId) {
          query = query.eq("organization_id", orgIdToUuid(orgId));
        }
        const { data, error } = await query;
        if (!error && data) {
          return NextResponse.json({ success: true, pages: data.map(mapPageRow) }, { headers: corsHeaders });
        }
      }
    } catch (e) {
      console.error("Supabase GET pages error:", e);
    }
  }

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

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const today = new Date().toISOString().slice(0, 10);
        const patch: Record<string, any> = {
          last_updated: today,
          updated_at: new Date().toISOString(),
        };
        if (updates.title !== undefined) patch.title = updates.title;
        if (updates.slug !== undefined) patch.slug = updates.slug;
        if (updates.updatedBy !== undefined) patch.editor = updates.updatedBy;
        if (updates.status !== undefined) patch.status = updates.status;
        if (updates.template !== undefined) patch.hero_headline = updates.template;

        const { data, error } = await supabase
          .from("pages")
          .update(patch)
          .eq("id", id)
          .select()
          .single();

        if (!error && data) {
          return NextResponse.json({ success: true, page: mapPageRow(data) }, { headers: corsHeaders });
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400, headers: corsHeaders });
        }
      }
    }

    const updated = db.updateCMSPage(id, updates);
    return NextResponse.json({ success: true, page: updated }, { headers: corsHeaders });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 400, headers: corsHeaders });
  }
}
