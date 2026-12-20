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

        if (!error && Array.isArray(data)) {
          const statusMap: Record<string, string> = {
            new: "New",
            in_review: "Under Review",
            under_review: "Under Review",
            contacted: "Proposal Sent",
            proposal_sent: "Proposal Sent",
            quoted: "Scheduled",
            scheduled: "Scheduled",
            closed: "Closed",
          };
          const mapped = data.map((row: any) => {
            const det = row.details_json || {};
            let timeline = det.followUpTimeline || [];
            if (!timeline.length && row.internal_notes) {
              try {
                const parsed = JSON.parse(row.internal_notes);
                if (Array.isArray(parsed)) timeline = parsed;
              } catch {
                timeline = [
                  {
                    id: "n1",
                    author: "Ops",
                    timestamp: new Date(row.updated_at || row.created_at).toISOString().slice(0, 16).replace("T", " "),
                    entry: row.internal_notes,
                  },
                ];
              }
            }
            const rawStatus = String(row.status || "New");
            const normalizedStatus = statusMap[rawStatus.toLowerCase().replace(/ /g, "_")] || rawStatus;
            return {
              id: row.id,
              organizationId: orgId,
              referenceNumber: row.reference_number,
              serviceCategory: det.serviceCategory || row.service_type || "Security Services",
              serviceSubType: det.serviceSubType || det.serviceType || row.service_type || "Commercial Security",
              organisationName: det.organisationName || row.company_name || row.client_name || "",
              clientName: det.clientName || row.client_name || "",
              email: row.email,
              phone: row.phone,
              location: row.location,
              requestedDate: det.requestedDate || new Date(row.created_at).toISOString().slice(0, 10),
              preferredStartDate: det.preferredStartDate || new Date(row.created_at).toISOString().slice(0, 10),
              status: normalizedStatus,
              assignedManager: det.assignedManager || "Duty Commander",
              payload: det.payload || {
                "Service Type": det.serviceSubType || det.serviceType || row.service_type || "Commercial Security",
                "Site Location": row.location,
              },
              followUpTimeline: timeline,
              details: det,
            };
          });
          return NextResponse.json({ success: true, requests: mapped }, { headers: corsHeaders });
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
    const { id, status, note, followUpTimeline, followUpEntry } = await req.json();

    if (isSupabaseConfigured()) {
      try {
        const supabase = getSupabaseAdmin();
        if (supabase) {
          const { data: existing } = await supabase
            .from("marketplace_requests")
            .select("*")
            .eq("id", id)
            .single();

          if (existing) {
            const det = existing.details_json || {};
            let nextTimeline = Array.isArray(followUpTimeline)
              ? followUpTimeline
              : Array.isArray(det.followUpTimeline)
              ? [...det.followUpTimeline]
              : [];

            if (followUpEntry) {
              nextTimeline = [followUpEntry, ...nextTimeline];
            } else if (note) {
              nextTimeline = [
                {
                  id: `ft-${Date.now()}`,
                  timestamp: new Date().toISOString().slice(0, 16).replace("T", " "),
                  author: "Operations Desk",
                  entry: note,
                },
                ...nextTimeline,
              ];
            }

            const patch: Record<string, any> = {
              updated_at: new Date().toISOString(),
              details_json: { ...det, followUpTimeline: nextTimeline },
              internal_notes: JSON.stringify(nextTimeline),
            };
            if (status !== undefined) patch.status = status;

            await supabase.from("marketplace_requests").update(patch).eq("id", id);
          }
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
