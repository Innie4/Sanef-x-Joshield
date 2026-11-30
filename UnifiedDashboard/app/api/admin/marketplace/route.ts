import { NextResponse } from "next/server";
import { db } from "@/lib/data-store";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orgId = searchParams.get("organizationId") || "org-jossyshield";

  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const orgUuid =
          orgId === "org-sanef"
            ? "22222222-2222-2222-2222-222222222222"
            : "11111111-1111-1111-1111-111111111111";

        const { data, error } = await supabase
          .from("marketplace_requests")
          .select("*")
          .eq("organization_id", orgUuid)
          .order("created_at", { ascending: false });

        if (data && data.length > 0) {
          const mapped = data.map((row: any) => ({
            id: row.id,
            organizationId: orgId,
            referenceNumber: row.reference_number,
            serviceType: row.service_type,
            clientName: row.client_name,
            organization: row.company_name || "",
            email: row.email,
            phone: row.phone,
            location: row.location,
            status:
              row.status === "new"
                ? "New"
                : row.status === "in_review"
                ? "In Review"
                : row.status === "contacted"
                ? "Contacted"
                : row.status === "quoted"
                ? "Quoted"
                : "Closed",
            details: row.details_json || {},
            receivedDate: new Date(row.created_at).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }),
            assignedOfficer: "Duty Commander (Operations)",
            internalNotes: row.internal_notes
              ? [
                  {
                    id: "n1",
                    author: "Ops",
                    timestamp: new Date(row.updated_at || row.created_at).toLocaleDateString(),
                    text: row.internal_notes,
                  },
                ]
              : [],
          }));
          return NextResponse.json({ success: true, requests: mapped });
        }
      }
    } catch (e) {
      console.error("Error fetching marketplace requests from Supabase:", e);
    }
  }

  return NextResponse.json({
    success: true,
    requests: db.getMarketplaceRequests(orgId),
  }, { headers: corsHeaders });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (isSupabaseConfigured()) {
      try {
        const supabase = getSupabaseAdmin();
        if (supabase) {
          await supabase.from("marketplace_requests").insert({
            organization_id: "11111111-1111-1111-1111-111111111111",
            reference_number: body.referenceNumber || `JS-REQ-2026-${Math.floor(1000 + Math.random() * 8999)}`,
            service_type: body.serviceCategory || body.serviceType || "Commercial Security",
            client_name: body.clientName || body.fullName || body.name || "Client Requisition",
            company_name: body.organisationName || body.organisation || null,
            email: body.email || "client@request.local",
            phone: body.phone || "N/A",
            location: body.location || "Lagos, Nigeria",
            details_json: body,
            status: "new",
          });
        }
      } catch (e) {
        console.error("Error creating marketplace request in Supabase:", e);
      }
    }

    const created = db.createMarketplaceRequest(body);
    return NextResponse.json({ success: true, request: created }, { headers: corsHeaders });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500, headers: corsHeaders });
  }
}

export async function PATCH(req: Request) {
  try {
    const { id, status, note } = await req.json();

    if (isSupabaseConfigured()) {
      try {
        const supabase = getSupabaseAdmin();
        if (supabase) {
          await supabase
            .from("marketplace_requests")
            .update({
              status: status ? status.toLowerCase().replace(/ /g, "_") : "new",
              internal_notes: note,
              updated_at: new Date().toISOString(),
            })
            .eq("id", id);
        }
      } catch (e) {
        console.error("Error updating marketplace request in Supabase:", e);
      }
    }

    const updated = db.updateMarketplaceRequestStatus(id, status, note);
    return NextResponse.json({
      success: true,
      request: updated,
    }, { headers: corsHeaders });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500, headers: corsHeaders });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "Missing request id" }, { status: 400, headers: corsHeaders });
    }

    if (isSupabaseConfigured()) {
      try {
        const supabase = getSupabaseAdmin();
        if (supabase) {
          await supabase.from("marketplace_requests").delete().eq("id", id);
        }
      } catch (e) {
        console.error("Error deleting marketplace request from Supabase:", e);
      }
    }

    const deleted = db.deleteMarketplaceRequest(id);
    return NextResponse.json({ success: true, deleted }, { headers: corsHeaders });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500, headers: corsHeaders });
  }
}
