import { NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { getDashboardApiUrl } from "@/lib/data";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const referenceId = `SANEF-DON-${Math.floor(10000 + Math.random() * 90000)}`;

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        // Record contact or donor ledger record
        await supabase.from("contact_submissions").insert({
          organization_id: "22222222-2222-2222-2222-222222222222", // SANEF
          name: body.donorName || "Supporter",
          email: body.email || "donor@pledge.local",
          phone: body.phone || null,
          subject: `Donation Pledge [${referenceId}]: ${body.campaign || "Community Infrastructure"} (${body.amount || "$50"})`,
          message: `Pledge Reference: ${referenceId}. Method: ${body.paymentMethod || "Bank Transfer"}. Notes: ${body.notes || "None"}`,
          status: "new",
        });
      }
    }

    // Forward to Unified Dashboard API
    const dashboardApi = getDashboardApiUrl();
    try {
      await fetch(`${dashboardApi}/api/admin/donations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          donorName: body.donorName || "Supporter",
          campaign: body.campaign || "Community Infrastructure",
          amount: body.amount ? (typeof body.amount === "number" ? `₦${body.amount.toLocaleString()}` : String(body.amount)) : "₦50,000",
          method: body.paymentMethod || "Bank Transfer",
          status: "Pending",
        }),
      });
    } catch (_) {}

    return NextResponse.json({
      success: true,
      referenceId,
      message: "Donation pledge logged successfully.",
      data: {
        ...body,
        referenceId,
        loggedAt: new Date().toISOString(),
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Failed to record donation" },
      { status: 500 }
    );
  }
}
