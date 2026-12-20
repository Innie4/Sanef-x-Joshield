import { NextResponse } from "next/server";
import { db } from "@/lib/data-store";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { orgIdToUuid, uuidToOrgId } from "@/lib/supabase-helpers";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function mapEnquiryRow(row: any) {
  const orgId = uuidToOrgId(row.organization_id);
  return {
    id: row.id,
    organizationId: orgId,
    refId: row.ref_id || `ENQ-${String(row.id).slice(0, 6).toUpperCase()}`,
    senderName: row.name,
    organisation: row.organisation || "Community",
    email: row.email,
    channel: row.channel || "Web Form",
    subject: row.subject || "General Inquiry",
    receivedDate: row.received_date || (row.created_at ? String(row.created_at).slice(0, 10) : new Date().toISOString().slice(0, 10)),
    status: row.status || "New",
    assignedTo: row.assigned_to || (orgId === "org-sanef" ? "Secretariat Ward Lead" : "Operations Dispatch"),
    message: row.message || "",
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
        let query = supabase.from("contact_submissions").select("*").order("created_at", { ascending: false });
        if (orgId) {
          query = query.eq("organization_id", orgIdToUuid(orgId));
        }
        const { data, error } = await query;
        if (!error && data) {
          return NextResponse.json({ success: true, enquiries: data.map(mapEnquiryRow) }, { headers: corsHeaders });
        }
      }
    } catch (e) {
      console.error("Supabase GET enquiries error:", e);
    }
  }

  return NextResponse.json({
    success: true,
    enquiries: db.getEnquiries(orgId || undefined),
  }, { headers: corsHeaders });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const org = body.organizationId || "org-sanef";
        const prefix = org === "org-sanef" ? "SAN-ENQ-2026" : "JS-ENQ-2026";
        const seq = Math.floor(100 + Math.random() * 900);

        const { data, error } = await supabase
          .from("contact_submissions")
          .insert({
            organization_id: orgIdToUuid(org),
            ref_id: body.refId || `${prefix}-${seq}`,
            name: body.senderName || body.name || body.fullName || "Citizen / Visitor",
            organisation: body.organisation || body.company || "Community",
            email: body.email || "visitor@contact.local",
            phone: body.phone || null,
            channel: body.channel || "Web Form",
            subject: body.subject || body.topic || body.service || "General Inquiry",
            received_date: body.receivedDate || new Date().toISOString().slice(0, 10),
            status: body.status || "New",
            assigned_to: body.assignedTo || (org === "org-sanef" ? "Secretariat Ward Lead" : "Operations Dispatch"),
            message: body.message || "",
          })
          .select()
          .single();

        if (!error && data) {
          return NextResponse.json({ success: true, enquiry: mapEnquiryRow(data) }, { headers: corsHeaders });
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400, headers: corsHeaders });
        }
      }
    }

    const created = db.createEnquiry(body);
    return NextResponse.json({ success: true, enquiry: created }, { headers: corsHeaders });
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
        if (updates.senderName !== undefined) patch.name = updates.senderName;
        if (updates.organisation !== undefined) patch.organisation = updates.organisation;
        if (updates.email !== undefined) patch.email = updates.email;
        if (updates.channel !== undefined) patch.channel = updates.channel;
        if (updates.subject !== undefined) patch.subject = updates.subject;
        if (updates.status !== undefined) patch.status = updates.status;
        if (updates.assignedTo !== undefined) patch.assigned_to = updates.assignedTo;
        if (updates.message !== undefined) patch.message = updates.message;

        const { data, error } = await supabase
          .from("contact_submissions")
          .update(patch)
          .eq("id", id)
          .select()
          .single();

        if (!error && data) {
          return NextResponse.json({ success: true, enquiry: mapEnquiryRow(data) }, { headers: corsHeaders });
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400, headers: corsHeaders });
        }
      }
    }

    const updated = db.updateEnquiry(id, updates);
    return NextResponse.json({ success: true, enquiry: updated }, { headers: corsHeaders });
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
        const { error } = await supabase.from("contact_submissions").delete().eq("id", id);
        if (!error) {
          return NextResponse.json({ success: true, deleted: true }, { headers: corsHeaders });
        }
        return NextResponse.json({ success: false, error: error.message }, { status: 400, headers: corsHeaders });
      }
    }

    const deleted = db.deleteEnquiry(id);
    return NextResponse.json({ success: true, deleted }, { headers: corsHeaders });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 400, headers: corsHeaders });
  }
}
