import { NextResponse } from "next/server";
import { db } from "@/lib/data-store";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { SANEF_ORG_UUID } from "@/lib/supabase-helpers";

function mapProjectRow(row: any) {
  const ed = row.evidence_data || {};
  const year = row.project_date ? String(row.project_date).slice(0, 4) : "2026";
  return {
    id: row.id,
    organizationId: "org-sanef" as const,
    referenceCode: ed.referenceCode || `SAN-PRJ-${year}-${String(row.id).slice(0, 3).toUpperCase()}`,
    title: row.title,
    category: row.category || "Solar Infrastructure",
    location: row.location || "Lagos, Nigeria",
    date: ed.dateLabel || row.project_date || "2026",
    year,
    partnerNames: Array.isArray(ed.partnerNames) ? ed.partnerNames : ["SANEF Community Council"],
    photoCount: Number(ed.photosCount ?? ed.photoCount ?? 4),
    pdfCount: Number(ed.pdfReportsCount ?? ed.pdfCount ?? 1),
    status: row.status === "published" ? "Published" : row.status === "draft" ? "Draft" : row.status === "archived" ? "Archived" : (row.status || "Published"),
    featured: Boolean(row.is_featured),
    summary: row.summary || "",
    outcomes: row.detailed_description || ed.outcomes || "Verified community safety intervention.",
  };
}

export async function GET() {
  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { data, error } = await supabase
          .from("projects")
          .select("*")
          .order("created_at", { ascending: false });

        if (!error && data) {
          return NextResponse.json({ success: true, projects: data.map(mapProjectRow) });
        }
      }
    } catch (e) {
      console.error("Error fetching projects from Supabase:", e);
    }
  }

  return NextResponse.json({
    success: true,
    projects: db.getSANEFProjects(),
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const seq = Math.floor(100 + Math.random() * 900);
        const { data, error } = await supabase
          .from("projects")
          .insert({
            organization_id: SANEF_ORG_UUID,
            title: body.title,
            summary: body.summary || "",
            detailed_description: body.outcomes || body.summary || "",
            category: body.category || "Solar Infrastructure",
            location: body.location || "Lagos, Nigeria",
            project_date: new Date().toISOString().split("T")[0],
            status: body.status || "Published",
            is_featured: Boolean(body.featured ?? true),
            evidence_data: {
              referenceCode: body.referenceCode || `SAN-PRJ-2026-${seq}`,
              dateLabel: body.date || "November 2026",
              partnerNames: Array.isArray(body.partnerNames)
                ? body.partnerNames
                : typeof body.partnerNames === "string"
                ? body.partnerNames.split(",").map((s: string) => s.trim()).filter(Boolean)
                : ["SANEF Community Council"],
              photoCount: Number(body.photoCount ?? (Array.isArray(body.gallery) ? body.gallery.length : 0)),
              pdfCount: Number(body.pdfCount ?? (Array.isArray(body.reports) ? body.reports.length : 0)),
              detailedDescription: body.detailedDescription || body.summary || "",
              coverImage: body.coverImage || null,
              coverCaption: body.coverCaption || null,
              gallery: Array.isArray(body.gallery) ? body.gallery : [],
              videos: Array.isArray(body.videos) ? body.videos : [],
              reports: Array.isArray(body.reports) ? body.reports : [],
            },
          })
          .select()
          .single();

        if (!error && data) {
          return NextResponse.json({ success: true, project: mapProjectRow(data) });
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400 });
        }
      }
    }

    const created = db.createSANEFProject(body);
    return NextResponse.json({ success: true, project: created });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { id, ...updates } = await req.json();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const patch: Record<string, any> = {};
        if (updates.title !== undefined) patch.title = updates.title;
        if (updates.summary !== undefined) patch.summary = updates.summary;
        if (updates.outcomes !== undefined) patch.detailed_description = updates.outcomes;
        if (updates.category !== undefined) patch.category = updates.category;
        if (updates.location !== undefined) patch.location = updates.location;
        if (updates.status !== undefined) patch.status = updates.status;
        if (updates.featured !== undefined) patch.is_featured = Boolean(updates.featured);

        const { data, error } = await supabase
          .from("projects")
          .update(patch)
          .eq("id", id)
          .select()
          .single();

        if (!error && data) {
          return NextResponse.json({ success: true, project: mapProjectRow(data) });
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400 });
        }
      }
    }

    const updated = db.updateSANEFProject(id, updates);
    return NextResponse.json({ success: true, project: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "Missing project id" }, { status: 400 });
    }

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { error } = await supabase.from("projects").delete().eq("id", id);
        if (!error) return NextResponse.json({ success: true, deleted: true });
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
      }
    }

    const deleted = db.deleteSANEFProject(id);
    return NextResponse.json({ success: true, deleted });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
