import { NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { getDashboardApiUrl } from "@/lib/data";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const seq = Math.floor(1000 + Math.random() * 8999);
    const applicantId = `JS-APP-2026-${seq}`;

    // If Supabase is configured, persist to database
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        await supabase.from("job_applications").insert({
          organization_id: "11111111-1111-1111-1111-111111111111", // JossyShield tenant
          applicant_name: body.fullName || body.name || "Candidate",
          email: body.email || "applicant@local.domain",
          phone: body.phone || "N/A",
          experience_years: parseInt(body.experience) || 1,
          pipeline_status: "new",
          notes: `Applied for: ${body.role || "General Guard Pool"}. Qualifications: ${body.qualifications || "Standard"}. Availability: ${body.availability || "Immediate"}`,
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
          organizationId: "org-jossyshield",
          fullName: body.fullName || body.name || "Candidate",
          email: body.email || "applicant@local.domain",
          phone: body.phone || "N/A",
          roleApplied: body.role || "General Security Operative",
          experienceYears: body.experience ? `${body.experience} years` : "3+ years",
          location: body.location || "Lagos, Nigeria",
          availability: body.availability || "Immediate",
          notes: `Applied for: ${body.role || "General Guard Pool"}. Qualifications: ${body.qualifications || "Standard"}`,
          status: "Review",
        }),
      });
    } catch (_) {}

    return NextResponse.json({
      success: true,
      applicantId,
      pipelineStatus: "New Application",
      message: "Application logged in JossyShield recruitment pipeline.",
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
