import { NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { getDashboardApiUrl } from "@/lib/data";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        await supabase.from("contact_submissions").insert({
          organization_id: "11111111-1111-1111-1111-111111111111", // JossyShield
          name: body.name || body.fullName || "Visitor",
          email: body.email,
          phone: body.phone || null,
          subject: body.service || body.subject || "Security Inquiries",
          message: body.message || "",
          status: "new",
        });
      }
    }

    // Forward to Unified Dashboard API
    const dashboardApi = getDashboardApiUrl();
    try {
      await fetch(`${dashboardApi}/api/admin/enquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: "org-jossyshield",
          senderName: body.name || body.fullName || "Visitor",
          email: body.email || "visitor@client.com",
          phone: body.phone || "N/A",
          organisation: body.organisation || "Commercial Client",
          subject: body.service || body.subject || "Security Services Inquiry",
          message: body.message || "",
          channel: "Web Form",
        }),
      });
    } catch (_) {}

    return NextResponse.json({
      success: true,
      message: "Message received by JossyShield operations dispatch.",
      data: {
        ...body,
        receivedAt: new Date().toISOString(),
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to submit contact message" },
      { status: 500 }
    );
  }
}
