import { NextResponse } from "next/server";
import { db } from "@/lib/data-store";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { orgIdToUuid, uuidToOrgId } from "@/lib/supabase-helpers";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function mapMediaRow(row: any) {
  return {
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
    uploadedAt: row.created_at ? String(row.created_at).slice(0, 10) : new Date().toISOString().slice(0, 10),
    accessScope: row.access_level === "private" ? "Restricted (Org Only)" : "Public",
  };
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const org = searchParams.get("org");
  const placement = searchParams.get("placement");

  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        let query = supabase.from("media").select("*").order("created_at", { ascending: false });
        if (org) {
          query = query.eq("organization_id", orgIdToUuid(org));
        }
        if (placement) {
          query = query.eq("placement", placement);
        }
        const { data, error } = await query;
        if (!error && data) {
          const assets = data.map(mapMediaRow);
          return NextResponse.json({ success: true, media: assets, data: assets }, { headers: corsHeaders });
        }
      }
    } catch (e) {
      console.error("Supabase GET media error:", e);
    }
  }

  const assets = db.getMediaAssets(org || undefined, placement || undefined);
  return NextResponse.json(
    {
      success: true,
      media: assets,
      data: assets,
    },
    { headers: corsHeaders }
  );
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const org = body.organizationId || "org-sanef";
        const prefix = org === "org-jossyshield" ? "JS-MED-" : "SAN-MED-";
        const seq = Math.floor(100 + Math.random() * 900);
        const format =
          body.format ||
          (body.type === "Video" ? "mp4" : body.type === "Audio" ? "mp3" : body.type === "PDF Report" ? "pdf" : "jpg");
        const mediaType = body.type || (format === "mp4" ? "Video" : format === "mp3" ? "Audio" : format === "pdf" ? "PDF Report" : "Image");
        const mimeMap: Record<string, string> = {
          jpg: "image/jpeg",
          jpeg: "image/jpeg",
          png: "image/png",
          webp: "image/webp",
          mp4: "video/mp4",
          mp3: "audio/mpeg",
          pdf: "application/pdf",
        };

        const { data, error } = await supabase
          .from("media")
          .insert({
            organization_id: orgIdToUuid(org),
            ref_id: body.refId || `${prefix}${seq}`,
            file_name: body.fileName || `media_asset_${seq}.${format}`,
            title: body.title || body.fileName || "Media Asset",
            description: body.description || "",
            placement: body.placement || "General Asset",
            media_type: mediaType,
            format,
            file_path: body.url || "/images/ajegunle-solar-dusk.jpg",
            mime_type: mimeMap[format] || "application/octet-stream",
            file_size_bytes: 0,
            file_size_label: body.fileSize || "1.5 MB",
            uploaded_by: body.uploadedBy || "Operations Desk",
            access_level: body.accessScope && body.accessScope !== "Public" ? "private" : "public",
          })
          .select()
          .single();

        if (!error && data) {
          const mapped = mapMediaRow(data);
          return NextResponse.json(
            { success: true, asset: mapped, media: mapped, data: mapped },
            { headers: corsHeaders }
          );
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400, headers: corsHeaders });
        }
      }
    }

    const created = db.createMediaAsset(body);
    return NextResponse.json(
      { success: true, asset: created, media: created, data: created },
      { headers: corsHeaders }
    );
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e.message },
      { status: 400, headers: corsHeaders }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Missing id" },
        { status: 400, headers: corsHeaders }
      );
    }

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const patch: Record<string, any> = {};
        if (updates.organizationId !== undefined) patch.organization_id = orgIdToUuid(updates.organizationId);
        if (updates.fileName !== undefined) patch.file_name = updates.fileName;
        if (updates.title !== undefined) patch.title = updates.title;
        if (updates.description !== undefined) patch.description = updates.description;
        if (updates.placement !== undefined) patch.placement = updates.placement;
        if (updates.type !== undefined) patch.media_type = updates.type;
        if (updates.format !== undefined) patch.format = updates.format;
        if (updates.url !== undefined) patch.file_path = updates.url;
        if (updates.fileSize !== undefined) patch.file_size_label = updates.fileSize;
        if (updates.accessScope !== undefined) {
          patch.access_level = updates.accessScope !== "Public" ? "private" : "public";
        }

        const { data, error } = await supabase
          .from("media")
          .update(patch)
          .eq("id", id)
          .select()
          .single();

        if (!error && data) {
          const mapped = mapMediaRow(data);
          return NextResponse.json(
            { success: true, asset: mapped, media: mapped, data: mapped },
            { headers: corsHeaders }
          );
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400, headers: corsHeaders });
        }
      }
    }

    const updated = db.updateMediaAsset(id, updates);
    return NextResponse.json(
      { success: true, asset: updated, media: updated, data: updated },
      { headers: corsHeaders }
    );
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e.message },
      { status: 400, headers: corsHeaders }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Missing id" },
        { status: 400, headers: corsHeaders }
      );
    }

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { error } = await supabase.from("media").delete().eq("id", id);
        if (!error) {
          return NextResponse.json({ success: true, deleted: true }, { headers: corsHeaders });
        }
        return NextResponse.json({ success: false, error: error.message }, { status: 400, headers: corsHeaders });
      }
    }

    const deleted = db.deleteMediaAsset(id);
    return NextResponse.json({ success: true, deleted }, { headers: corsHeaders });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e.message },
      { status: 400, headers: corsHeaders }
    );
  }
}
