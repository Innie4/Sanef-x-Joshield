import { NextResponse } from "next/server";
import { PLATFORM_USERS } from "@/lib/data-store";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function mapUserRow(row: any) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    roleTitle: row.role_title,
    orgScope: row.org_scope,
    status: row.status,
    lastActive: row.last_active || "Just now",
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
          .from("platform_users")
          .select("*")
          .order("created_at", { ascending: true });
        if (!error && data) {
          return NextResponse.json({ success: true, users: data.map(mapUserRow) }, { headers: corsHeaders });
        }
      }
    } catch (e) {
      console.error("Supabase GET users error:", e);
    }
  }

  return NextResponse.json({
    success: true,
    users: PLATFORM_USERS,
  }, { headers: corsHeaders });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { data, error } = await supabase
          .from("platform_users")
          .insert({
            name: body.name,
            email: body.email,
            role_title: body.roleTitle || "Operations Editor",
            org_scope: body.orgScope || "Both Organisations",
            status: body.status || "Active",
            last_active: "Just now",
          })
          .select()
          .single();

        if (!error && data) {
          return NextResponse.json({ success: true, user: mapUserRow(data) }, { headers: corsHeaders });
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400, headers: corsHeaders });
        }
      }
    }

    return NextResponse.json({
      success: true,
      user: { id: `usr-${Date.now()}`, ...body, lastActive: "Just now" },
    }, { headers: corsHeaders });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 400, headers: corsHeaders });
  }
}

export async function PUT(req: Request) {
  try {
    const { id, ...updates } = await req.json();
    if (!id) return NextResponse.json({ success: false, error: "Missing id" }, { status: 400, headers: corsHeaders });

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const patch: Record<string, any> = {};
        if (updates.name !== undefined) patch.name = updates.name;
        if (updates.email !== undefined) patch.email = updates.email;
        if (updates.roleTitle !== undefined) patch.role_title = updates.roleTitle;
        if (updates.orgScope !== undefined) patch.org_scope = updates.orgScope;
        if (updates.status !== undefined) patch.status = updates.status;

        const { data, error } = await supabase
          .from("platform_users")
          .update(patch)
          .eq("id", id)
          .select()
          .single();
        if (!error && data) {
          return NextResponse.json({ success: true, user: mapUserRow(data) }, { headers: corsHeaders });
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400, headers: corsHeaders });
        }
      }
    }

    return NextResponse.json({ success: true, user: { id, ...updates } }, { headers: corsHeaders });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 400, headers: corsHeaders });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ success: false, error: "Missing id" }, { status: 400, headers: corsHeaders });

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { error } = await supabase.from("platform_users").delete().eq("id", id);
        if (!error) return NextResponse.json({ success: true, deleted: true }, { headers: corsHeaders });
        return NextResponse.json({ success: false, error: error.message }, { status: 400, headers: corsHeaders });
      }
    }

    return NextResponse.json({ success: true, deleted: true }, { headers: corsHeaders });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 400, headers: corsHeaders });
  }
}
