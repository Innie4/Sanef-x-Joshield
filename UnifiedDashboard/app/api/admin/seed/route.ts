import { NextResponse } from "next/server";
import { db, PLATFORM_USERS } from "@/lib/data-store";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { JOSSY_ORG_UUID, SANEF_ORG_UUID, orgIdToUuid } from "@/lib/supabase-helpers";

export async function POST() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ success: false, error: "Supabase not configured" }, { status: 400 });
  }
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ success: false, error: "Supabase client unavailable" }, { status: 500 });
  }

  const results: Record<string, number> = {};

  try {
    // 1. Projects
    const { count: pCount } = await supabase.from("projects").select("*", { count: "exact", head: true });
    if ((pCount ?? 0) === 0) {
      const rows = db.getSANEFProjects().map((p) => ({
        organization_id: SANEF_ORG_UUID,
        title: p.title,
        summary: p.summary,
        detailed_description: p.outcomes,
        category: p.category,
        location: p.location,
        project_date: "2026-08-15",
        status: p.status,
        is_featured: p.featured,
        evidence_data: {
          referenceCode: p.referenceCode,
          dateLabel: p.date,
          partnerNames: p.partnerNames,
          photoCount: p.photoCount,
          pdfCount: p.pdfCount,
        },
      }));
      await supabase.from("projects").insert(rows);
      results.projects = rows.length;
    }

    // 2. Partnerships
    const { count: partCount } = await supabase.from("partnerships").select("*", { count: "exact", head: true });
    if ((partCount ?? 0) === 0) {
      const rows = db.getSANEFPartnerships().map((p) => ({
        organization_id: SANEF_ORG_UUID,
        name: p.partnerName,
        partnership_type: p.partnershipType,
        partnership_period: p.partnershipPeriod,
        profile_summary: p.jointProjects[0] || "Community Safety Project",
        contributions_summary: p.contributions,
      }));
      await supabase.from("partnerships").insert(rows);
      results.partnerships = rows.length;
    }

    // 3. Events
    const { count: eCount } = await supabase.from("events").select("*", { count: "exact", head: true });
    if ((eCount ?? 0) === 0) {
      const rows = db.getEvents().map((e) => ({
        organization_id: orgIdToUuid(e.organizationId),
        title: e.title,
        description: e.title,
        event_date: new Date(e.date || "2026-12-01").toISOString(),
        location: e.location,
        status: e.status,
      }));
      await supabase.from("events").insert(rows);
      results.events = rows.length;
    }

    // 4. Services
    const { count: sCount } = await supabase.from("services").select("*", { count: "exact", head: true });
    if ((sCount ?? 0) === 0) {
      const rows = db.getServices().map((s) => ({
        organization_id: JOSSY_ORG_UUID,
        category: s.pillar === "Consultancy" ? "consultancy" : s.pillar === "Training" ? "training" : "security",
        title: s.name,
        description: s.slaStandard,
        scope: s.slaStandard,
        is_active: s.status === "Published",
      }));
      await supabase.from("services").insert(rows);
      results.services = rows.length;
    }

    // 5. Jobs
    const { count: jCount } = await supabase.from("jobs").select("*", { count: "exact", head: true });
    if ((jCount ?? 0) === 0) {
      const rows = db.getVacancies().map((v) => ({
        organization_id: orgIdToUuid(v.organizationId),
        title: v.title,
        role_description: v.department,
        requirements: "Verified qualifications and clean vetting records.",
        location: v.location,
        deadline: v.deadline && /^\d{4}-\d{2}-\d{2}$/.test(v.deadline) ? v.deadline : "2026-12-31",
        status: v.status === "Open" ? "open" : "closed",
      }));
      await supabase.from("jobs").insert(rows);
      results.jobs = rows.length;
    }

    // 6. Testimonials
    const { count: tCount } = await supabase.from("testimonials").select("*", { count: "exact", head: true });
    if ((tCount ?? 0) === 0) {
      const rows = db.getTestimonials().map((t) => ({
        organization_id: JOSSY_ORG_UUID,
        client_name: t.clientName,
        client_title: t.organisation,
        quote: t.quote,
        rating: 5,
        is_approved: t.status === "Approved",
      }));
      await supabase.from("testimonials").insert(rows);
      results.testimonials = rows.length;
    }

    // 7. Blog Posts
    const { count: bCount } = await supabase.from("blog_posts").select("*", { count: "exact", head: true });
    if ((bCount ?? 0) === 0) {
      const rows = db.getBlogPosts().map((b) => ({
        organization_id: orgIdToUuid(b.organizationId),
        ref_id: b.refId,
        title: b.title,
        slug: b.slug,
        category: b.category,
        author_name: b.author,
        published_date: b.publishedDate,
        status: b.status,
        is_featured: Boolean(b.featured),
        summary: b.excerpt,
        body_html: b.content,
        cover_image: b.coverImage,
        read_time: b.readTime,
      }));
      await supabase.from("blog_posts").insert(rows);
      results.blog_posts = rows.length;
    }

    // 8. Media
    const { count: mCount } = await supabase.from("media").select("*", { count: "exact", head: true });
    if ((mCount ?? 0) === 0) {
      const rows = db.getMediaAssets().map((m) => ({
        organization_id: orgIdToUuid(m.organizationId),
        ref_id: m.refId,
        file_name: m.fileName,
        title: m.title,
        description: m.description || "",
        placement: m.placement,
        media_type: m.type,
        format: m.format,
        file_path: m.url,
        mime_type: m.type === "Video" ? "video/mp4" : m.type === "Audio" ? "audio/mpeg" : m.type === "PDF Report" ? "application/pdf" : "image/jpeg",
        file_size_bytes: 0,
        file_size_label: m.fileSize,
        uploaded_by: m.uploadedBy,
        access_level: m.accessScope !== "Public" ? "private" : "public",
      }));
      await supabase.from("media").insert(rows);
      results.media = rows.length;
    }

    // 9. CMS Pages
    const { count: pgCount } = await supabase.from("pages").select("*", { count: "exact", head: true });
    if ((pgCount ?? 0) === 0) {
      const rows = db.getCMSPages().map((pg) => ({
        organization_id: orgIdToUuid(pg.organizationId),
        ref_id: pg.id.toUpperCase(),
        title: pg.title,
        slug: pg.slug,
        status: pg.status,
        editor: pg.updatedBy,
        hero_headline: pg.template,
        last_updated: pg.lastUpdated,
      }));
      await supabase.from("pages").insert(rows);
      results.pages = rows.length;
    }

    // 10. Donations
    const { count: dCount } = await supabase.from("donations").select("*", { count: "exact", head: true });
    if ((dCount ?? 0) === 0) {
      const rows = db.getDonations().map((d) => ({
        organization_id: SANEF_ORG_UUID,
        ref_id: d.refId,
        donor_name: d.donorName,
        campaign: d.campaign,
        amount: d.amount,
        method: d.method,
        donation_date: d.date,
        status: d.status,
      }));
      await supabase.from("donations").insert(rows);
      results.donations = rows.length;
    }

    // 11. Enquiries
    const { count: enqCount } = await supabase.from("contact_submissions").select("*", { count: "exact", head: true });
    if ((enqCount ?? 0) === 0) {
      const rows = db.getEnquiries().map((e) => ({
        organization_id: orgIdToUuid(e.organizationId),
        ref_id: e.refId,
        name: e.senderName,
        organisation: e.organisation,
        email: e.email,
        channel: e.channel,
        subject: e.subject,
        received_date: e.receivedDate,
        status: e.status,
        assigned_to: e.assignedTo,
        message: e.message,
      }));
      await supabase.from("contact_submissions").insert(rows);
      results.enquiries = rows.length;
    }

    // 12. Platform Users
    const { count: uCount } = await supabase.from("platform_users").select("*", { count: "exact", head: true });
    if ((uCount ?? 0) === 0) {
      const rows = PLATFORM_USERS.map((u) => ({
        name: u.name,
        email: u.email,
        role_title: u.sanefRole || u.jossyRole || "Editor",
        org_scope: u.sanefRole && u.jossyRole ? "Both Organisations" : u.sanefRole ? "SANEF" : "JossyShield",
        status: u.status,
        last_active: u.lastActive,
      }));
      await supabase.from("platform_users").insert(rows);
      results.platform_users = rows.length;
    }

    // 13. Marketplace Requests
    const { count: mrCount } = await supabase.from("marketplace_requests").select("*", { count: "exact", head: true });
    if ((mrCount ?? 0) === 0) {
      const rows = db.getMarketplaceRequests("org-jossyshield").map((r) => ({
        organization_id: JOSSY_ORG_UUID,
        reference_number: r.referenceNumber,
        service_type: r.serviceCategory || r.serviceSubType,
        client_name: r.clientName || r.organisationName,
        company_name: r.organisationName || null,
        email: r.email || "client@request.ng",
        phone: r.phone || "N/A",
        location: r.location || "Lagos",
        status: r.status || "New",
        internal_notes: JSON.stringify(r.followUpTimeline || []),
        details_json: {
          serviceCategory: r.serviceCategory,
          serviceSubType: r.serviceSubType,
          organisationName: r.organisationName,
          clientName: r.clientName,
          requestedDate: r.requestedDate,
          preferredStartDate: r.preferredStartDate,
          assignedManager: r.assignedManager,
          payload: r.payload || {},
          followUpTimeline: r.followUpTimeline || [],
        },
      }));
      await supabase.from("marketplace_requests").insert(rows);
      results.marketplace_requests = rows.length;
    }

    // 14. Job Applications
    const { count: appCount } = await supabase.from("job_applications").select("*", { count: "exact", head: true });
    if ((appCount ?? 0) === 0) {
      const rows = db.getJobApplications("org-jossyshield").map((a) => ({
        organization_id: JOSSY_ORG_UUID,
        applicant_name: a.applicantName,
        email: a.email,
        phone: a.phone,
        experience_years: a.experienceYears || 1,
        pipeline_status: a.stage || "New Application",
        notes: JSON.stringify({
          referenceCode: a.referenceCode,
          role: a.role,
          sourceType: a.sourceType,
          location: a.location,
          qualifications: a.qualifications,
          availability: a.availability,
          cvFileName: a.cvFileName,
          cvFileSize: a.cvFileSize,
          cvSummary: a.cvSummary,
          assignedReviewer: a.assignedReviewer,
          appliedDate: a.appliedDate,
          skills: a.skills || [],
          interviews: a.interviews || [],
          restrictedNotes: a.restrictedNotes || [],
          inTalentPool: Boolean(a.inTalentPool),
        }),
      }));
      await supabase.from("job_applications").insert(rows);
      results.job_applications = rows.length;
    }

    return NextResponse.json({ success: true, seeded: results });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
