import { NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { SANEF_ORG_UUID } from "@/lib/supabase-helpers";
import { DEFAULT_SANEF_ORGANOGRAM, type OrganogramNode } from "@/lib/organogram-defaults";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, PUT, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

let memoryOrganogram: OrganogramNode[] = DEFAULT_SANEF_ORGANOGRAM;

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export async function GET() {
  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { data, error } = await supabase
          .from("pages")
          .select("body_content")
          .eq("organization_id", SANEF_ORG_UUID)
          .eq("slug", "/organogram")
          .maybeSingle();

        if (!error && data?.body_content) {
          const parsed = JSON.parse(data.body_content);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return NextResponse.json({ success: true, nodes: parsed }, { headers: corsHeaders });
          }
        }
      }
    } catch (e) {
      console.error("Supabase GET organogram error:", e);
    }
  }

  return NextResponse.json({ success: true, nodes: memoryOrganogram }, { headers: corsHeaders });
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const nodes: OrganogramNode[] = Array.isArray(body.nodes) ? body.nodes : [];
    if (nodes.length === 0) {
      return NextResponse.json({ success: false, error: "Invalid organogram nodes payload" }, { status: 400, headers: corsHeaders });
    }

    memoryOrganogram = nodes;

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const today = new Date().toISOString().slice(0, 10);
        const nowIso = new Date().toISOString();
        const serialized = JSON.stringify(nodes);

        const { data: existing } = await supabase
          .from("pages")
          .select("id")
          .eq("organization_id", SANEF_ORG_UUID)
          .eq("slug", "/organogram")
          .maybeSingle();

        if (existing?.id) {
          const { error } = await supabase
            .from("pages")
            .update({
              body_content: serialized,
              last_updated: today,
              updated_at: nowIso,
              editor: body.editor || "Admin Desk",
            })
            .eq("id", existing.id);
          if (error) {
            return NextResponse.json({ success: false, error: error.message }, { status: 400, headers: corsHeaders });
          }
        } else {
          const { error } = await supabase.from("pages").insert({
            organization_id: SANEF_ORG_UUID,
            slug: "/organogram",
            title: "SANEF Interactive Organogram",
            hero_headline: "Organogram of Safe Neighbourhood Foundation (SANEF)",
            body_content: serialized,
            status: "Published",
            last_updated: today,
            editor: body.editor || "Admin Desk",
            updated_at: nowIso,
          });
          if (error) {
            return NextResponse.json({ success: false, error: error.message }, { status: 400, headers: corsHeaders });
          }
        }
      }
    }

    return NextResponse.json({ success: true, nodes }, { headers: corsHeaders });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 400, headers: corsHeaders });
  }
}
