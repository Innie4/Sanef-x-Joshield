import { NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function inferTypeAndFormat(fileName: string, mimeType: string) {
  const ext = (fileName.split(".").pop() || "").toLowerCase();
  if (["mp4", "webm", "mov"].includes(ext) || mimeType.startsWith("video/")) {
    return { type: "Video" as const, format: ext || "mp4" };
  }
  if (["mp3", "wav", "ogg", "m4a"].includes(ext) || mimeType.startsWith("audio/")) {
    return { type: "Audio" as const, format: ext || "mp3" };
  }
  if (ext === "pdf" || mimeType === "application/pdf") {
    return { type: "PDF Report" as const, format: "pdf" };
  }
  return { type: "Image" as const, format: ext || "jpg" };
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const org = (formData.get("org") as string) || "org-sanef";

    if (!file) {
      return NextResponse.json({ success: false, error: "No file provided" }, { status: 400, headers: corsHeaders });
    }

    const { type, format } = inferTypeAndFormat(file.name, file.type);
    const fileSize = formatBytes(file.size);
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storagePath = `${org}/${Date.now()}_${cleanName}`;

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const arrayBuffer = await file.arrayBuffer();
        const buffer = new Uint8Array(arrayBuffer);

        const { error: uploadError } = await supabase.storage
          .from("media")
          .upload(storagePath, buffer, {
            contentType: file.type || "application/octet-stream",
            upsert: true,
          });

        if (uploadError) {
          return NextResponse.json(
            { success: false, error: `Storage upload failed: ${uploadError.message}` },
            { status: 500, headers: corsHeaders }
          );
        }

        const { data: urlData } = supabase.storage.from("media").getPublicUrl(storagePath);

        return NextResponse.json(
          {
            success: true,
            url: urlData.publicUrl,
            fileName: file.name,
            fileSize,
            format,
            type,
            mimeType: file.type,
            sizeBytes: file.size,
          },
          { headers: corsHeaders }
        );
      }
    }

    // Fallback for local dev without Supabase: return data URL for small files
    const bytes = new Uint8Array(await file.arrayBuffer());
    const base64 = Buffer.from(bytes).toString("base64");
    const dataUrl = `data:${file.type || "application/octet-stream"};base64,${base64}`;

    return NextResponse.json(
      {
        success: true,
        url: dataUrl,
        fileName: file.name,
        fileSize,
        format,
        type,
        mimeType: file.type,
        sizeBytes: file.size,
      },
      { headers: corsHeaders }
    );
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Upload failed" },
      { status: 500, headers: corsHeaders }
    );
  }
}
