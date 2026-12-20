import { NextResponse } from "next/server";
import { db } from "@/lib/data-store";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { orgIdToUuid, SANEF_ORG_UUID, uuidToOrgId } from "@/lib/supabase-helpers";
import { DEFAULT_SANEF_ORGANOGRAM } from "@/lib/organogram-defaults";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const org = searchParams.get("org");

  try {
    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        if (type === "projects") {
          const { data, error } = await supabase
            .from("projects")
            .select("*")
            .order("created_at", { ascending: false });
          if (!error && data) {
            const mapped = data.map((row: any) => {
              const ed = row.evidence_data || {};
              const year = row.project_date ? String(row.project_date).slice(0, 4) : "2026";
              return {
                id: row.id,
                organizationId: "org-sanef",
                referenceCode: ed.referenceCode || `SAN-PRJ-${year}-${String(row.id).slice(0, 3).toUpperCase()}`,
                title: row.title,
                category: row.category || "Solar Infrastructure",
                location: row.location || "Lagos, Nigeria",
                date: ed.dateLabel || row.project_date || "2026",
                year,
                partnerNames: Array.isArray(ed.partnerNames) ? ed.partnerNames : ["SANEF Community Council"],
                photoCount: Number(ed.photosCount ?? ed.photoCount ?? 4),
                pdfCount: Number(ed.pdfReportsCount ?? ed.pdfCount ?? 1),
                status: row.status || "Published",
                featured: Boolean(row.is_featured),
                summary: row.summary || "",
                detailedDescription: ed.detailedDescription || row.detailed_description || row.summary || "",
                outcomes: row.detailed_description || "Verified community safety intervention.",
                coverImage: ed.coverImage || null,
                coverCaption: ed.coverCaption || null,
                gallery: Array.isArray(ed.gallery) ? ed.gallery : [],
                videos: Array.isArray(ed.videos) ? ed.videos : [],
                reports: Array.isArray(ed.reports) ? ed.reports : [],
              };
            });
            return NextResponse.json({ success: true, data: mapped }, { headers: corsHeaders });
          }
        } else if (type === "partnerships") {
          const { data, error } = await supabase
            .from("partnerships")
            .select("*")
            .order("created_at", { ascending: false });
          if (!error && data) {
            const mapped = data.map((row: any) => ({
              id: row.id,
              organizationId: "org-sanef",
              partnerName: row.name,
              partnershipPeriod: row.partnership_period || "2026 – Present",
              partnershipType: row.partnership_type || "Technical Partner",
              jointProjects: [row.profile_summary || "Community Safety Project"],
              contributions: row.contributions_summary || "Operational coordination.",
              outcomes: "Under active execution.",
              status: "Active",
              evidenceCount: 3,
            }));
            return NextResponse.json({ success: true, data: mapped }, { headers: corsHeaders });
          }
        } else if (type === "events") {
          let query = supabase.from("events").select("*").order("created_at", { ascending: false });
          if (org) query = query.eq("organization_id", orgIdToUuid(org));
          const { data, error } = await query;
          if (!error && data) {
            const mapped = data.map((row: any) => ({
              id: row.id,
              organizationId: uuidToOrgId(row.organization_id),
              refId: `SAN-EVT-${String(row.id).slice(0, 4).toUpperCase()}`,
              title: row.title,
              date: row.event_date ? String(row.event_date).split("T")[0] : "2026-12-01",
              location: row.location,
              type: row.status === "Completed" ? "Past" : "Upcoming",
              status: row.status || "Published",
            }));
            return NextResponse.json({ success: true, data: mapped }, { headers: corsHeaders });
          }
        } else if (type === "services") {
          let query = supabase.from("services").select("*").eq("is_active", true).order("created_at", { ascending: false });
          if (org) query = query.eq("organization_id", orgIdToUuid(org));
          const { data, error } = await query;
          if (!error && data) {
            const mapped = data.map((row: any) => ({
              id: row.id,
              organizationId: uuidToOrgId(row.organization_id),
              category: row.category,
              pillar:
                row.category === "consultancy"
                  ? "Consultancy"
                  : row.category === "training"
                  ? "Training"
                  : "Security Services",
              name: row.title,
              title: row.title,
              slaStandard: row.description || "Standard Shift Protocol",
              status: row.is_active ? "Published" : "Draft",
            }));
            return NextResponse.json({ success: true, data: mapped }, { headers: corsHeaders });
          }
        } else if (type === "vacancies" || type === "jobs") {
          let query = supabase.from("jobs").select("*").eq("status", "open").order("created_at", { ascending: false });
          if (org) query = query.eq("organization_id", orgIdToUuid(org));
          const { data, error } = await query;
          if (!error && data) {
            const mapped = data.map((row: any) => ({
              id: row.id,
              organizationId: uuidToOrgId(row.organization_id),
              refId: `VAC-${String(row.id).slice(0, 4).toUpperCase()}`,
              title: row.title,
              department: row.role_description || "Operations",
              location: row.location,
              type: "Full-Time",
              deadline: row.deadline ? String(row.deadline).split("T")[0] : "2026-12-31",
              status: "Open",
            }));
            return NextResponse.json({ success: true, data: mapped }, { headers: corsHeaders });
          }
        } else if (type === "testimonials") {
          let query = supabase.from("testimonials").select("*").eq("is_approved", true).order("created_at", { ascending: false });
          if (org) query = query.eq("organization_id", orgIdToUuid(org));
          const { data, error } = await query;
          if (!error && data) {
            const mapped = data.map((row: any) => ({
              id: row.id,
              organizationId: uuidToOrgId(row.organization_id),
              clientName: row.client_name,
              organisation: row.client_title || "Commercial Facility",
              quote: row.quote,
              status: "Approved",
            }));
            return NextResponse.json({ success: true, data: mapped }, { headers: corsHeaders });
          }
        } else if (type === "blogs" || type === "blog") {
          let query = supabase.from("blog_posts").select("*").order("created_at", { ascending: false });
          if (org) query = query.eq("organization_id", orgIdToUuid(org));
          const statusFilter = searchParams.get("status");
          if (statusFilter && statusFilter !== "all") {
            query = query.ilike("status", statusFilter);
          } else if (!statusFilter) {
            query = query.eq("status", "Published");
          }
          const { data, error } = await query;
          if (!error && data) {
            const mapped = data.map((row: any) => ({
              id: row.id,
              organizationId: uuidToOrgId(row.organization_id),
              refId: row.ref_id || `ART-${String(row.id).slice(0, 6).toUpperCase()}`,
              title: row.title,
              slug: row.slug,
              category: row.category || "General",
              author: row.author_name || "Editorial Desk",
              publishedDate: row.published_date || (row.created_at ? String(row.created_at).slice(0, 10) : "2026-11-20"),
              status: row.status || "Published",
              featured: Boolean(row.is_featured),
              excerpt: row.summary || "",
              content: row.body_html || "",
              coverImage: row.cover_image || "/images/ajegunle-solar-dusk.jpg",
              readTime: row.read_time || "4 min read",
            }));
            return NextResponse.json({ success: true, data: mapped }, { headers: corsHeaders });
          }
        } else if (type === "media" || type === "assets") {
          const placement = searchParams.get("placement");
          let query = supabase.from("media").select("*").order("created_at", { ascending: false });
          if (org) query = query.eq("organization_id", orgIdToUuid(org));
          if (placement) query = query.eq("placement", placement);
          const { data, error } = await query;
          if (!error && data) {
            const mapped = data.map((row: any) => ({
              id: row.id,
              organizationId: uuidToOrgId(row.organization_id),
              refId: row.ref_id || `MED-${String(row.id).slice(0, 6).toUpperCase()}`,
              fileName: row.file_name,
              title: row.title || row.file_name,
              description: row.description || "",
              placement: row.placement || "General Asset",
              type: row.media_type || "Image",
              format: row.format || "jpg",
              url: row.file_path,
              fileSize: row.file_size_label || "1.5 MB",
              uploadedBy: row.uploaded_by || "Operations Desk",
              uploadedAt: row.created_at ? String(row.created_at).slice(0, 10) : "2026-11-20",
              accessScope: row.access_level === "private" ? "Restricted (RBAC)" : "Public",
            }));
            return NextResponse.json({ success: true, data: mapped }, { headers: corsHeaders });
          }
        } else if (type === "pages" || type === "page") {
          let query = supabase.from("pages").select("*").order("created_at", { ascending: true });
          if (org) query = query.eq("organization_id", orgIdToUuid(org));
          const { data, error } = await query;
          if (!error && data) {
            const mapped = data.map((row: any) => ({
              id: row.id,
              organizationId: uuidToOrgId(row.organization_id),
              slug: row.slug,
              title: row.title,
              template: row.hero_headline || "Standard Page",
              lastUpdated: row.last_updated || "2026-11-20",
              updatedBy: row.editor || "Admin Desk",
              status: row.status || "Published",
            }));
            return NextResponse.json({ success: true, data: mapped }, { headers: corsHeaders });
          }
        } else if (type === "organogram") {
          const { data, error } = await supabase
            .from("pages")
            .select("content_json")
            .eq("organization_id", SANEF_ORG_UUID)
            .eq("slug", "/organogram")
            .maybeSingle();
          const savedNodes = data?.content_json?.nodes;
          if (!error && Array.isArray(savedNodes) && savedNodes.length > 0) {
            return NextResponse.json({ success: true, data: savedNodes }, { headers: corsHeaders });
          }
          return NextResponse.json({ success: true, data: DEFAULT_SANEF_ORGANOGRAM }, { headers: corsHeaders });
        }
      }
    }

    // 2. Fall back to live in-memory repository
    if (type === "organogram") {
      return NextResponse.json({ success: true, data: DEFAULT_SANEF_ORGANOGRAM }, { headers: corsHeaders });
    }
    if (type === "projects") {
      return NextResponse.json({ success: true, data: db.getSANEFProjects() }, { headers: corsHeaders });
    }
    if (type === "partnerships") {
      return NextResponse.json({ success: true, data: db.getSANEFPartnerships() }, { headers: corsHeaders });
    }
    if (type === "events") {
      return NextResponse.json({ success: true, data: db.getEvents(org || undefined) }, { headers: corsHeaders });
    }
    if (type === "services") {
      return NextResponse.json({ success: true, data: db.getServices(org || undefined) }, { headers: corsHeaders });
    }
    if (type === "vacancies" || type === "jobs") {
      return NextResponse.json({ success: true, data: db.getVacancies(org || undefined) }, { headers: corsHeaders });
    }
    if (type === "testimonials") {
      return NextResponse.json({ success: true, data: db.getTestimonials(org || undefined) }, { headers: corsHeaders });
    }
    if (type === "blogs" || type === "blog") {
      let posts = db.getBlogPosts(org || undefined);
      const statusFilter = searchParams.get("status");
      if (statusFilter && statusFilter !== "all") {
        posts = posts.filter((p) => p.status.toLowerCase() === statusFilter.toLowerCase());
      } else if (!statusFilter) {
        posts = posts.filter((p) => p.status === "Published");
      }
      return NextResponse.json({ success: true, data: posts }, { headers: corsHeaders });
    }
    if (type === "media" || type === "assets") {
      const placement = searchParams.get("placement");
      const assets = db.getMediaAssets(org || undefined, placement || undefined);
      return NextResponse.json({ success: true, data: assets }, { headers: corsHeaders });
    }
    if (type === "pages" || type === "page") {
      return NextResponse.json({ success: true, data: db.getCMSPages(org || undefined) }, { headers: corsHeaders });
    }
    if (type === "donations" || type === "donation") {
      return NextResponse.json({ success: true, data: db.getDonations() }, { headers: corsHeaders });
    }
    if (type === "enquiries" || type === "enquiry") {
      return NextResponse.json({ success: true, data: db.getEnquiries(org || undefined) }, { headers: corsHeaders });
    }

    return NextResponse.json({ success: false, error: "Invalid type parameter" }, { status: 400, headers: corsHeaders });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500, headers: corsHeaders });
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}
