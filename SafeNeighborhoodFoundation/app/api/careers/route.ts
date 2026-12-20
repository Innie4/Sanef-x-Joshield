import { NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { getDashboardApiUrl } from "@/lib/data";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const seq = Math.floor(1000 + Math.random() * 8999);
    const applicantId = `SAN-APP-2026-${seq}`;

    // If Supabase is configured, persist to database
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        await supabase.from("job_applications").insert({
          organization_id: "22222222-2222-2222-2222-222222222222", // SANEF tenant
          applicant_name: body.fullName || body.name || "Candidate",
          email: body.email || "applicant@local.domain",
          phone: body.phone || "N/A",
          experience_years: parseInt(body.experience) || 2,
          pipeline_status: "new",
          notes: `Role: ${body.role || body.roleApplied || "Community Fellow"}. Notes: ${body.note || body.notes || ""}`,
        });
      }
    }

    // Forward to Unified Dashboard API
    const dashboardApi = getDashboardApiUrl();
    try {
      await fetch(`${dashboardApi}/api/admin/recruitment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: "org-sanef",
          fullName: body.fullName || body.name || "Candidate",
          email: body.email || "applicant@local.domain",
          phone: body.phone || "N/A",
          roleApplied: body.role || body.roleApplied || "Field Fellow",
          experienceYears: body.experience || "2+ years",
          location: body.location || "Lagos, Nigeria",
          availability: "Immediate",
          notes: body.note || body.notes || "",
          status: "Review",
        }),
      });
    } catch (_) {}

    return NextResponse.json({
      success: true,
      applicantId,
      message: "Application logged in SANEF recruitment pipeline.",
      data: {
        ...body,
        applicantId,
        createdAt: new Date().toISOString(),
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to submit application" },
      { status: 500 }
    );
  }
}
