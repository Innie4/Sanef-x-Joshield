import { NextResponse } from "next/server";
import { db } from "@/lib/data-store";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { orgIdToUuid, uuidToOrgId } from "@/lib/supabase-helpers";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function mapBlogRow(row: any) {
  return {
    id: row.id,
    organizationId: uuidToOrgId(row.organization_id),
    refId: row.ref_id || `ART-${String(row.id).slice(0, 6).toUpperCase()}`,
    title: row.title,
    slug: row.slug,
    category: row.category || "General",
    author: row.author_name || "Editorial Desk",
    publishedDate: row.published_date || (row.created_at ? String(row.created_at).slice(0, 10) : new Date().toISOString().slice(0, 10)),
    status: row.status || "Published",
    featured: Boolean(row.is_featured),
    excerpt: row.summary || "",
    content: row.body_html || "",
    coverImage: row.cover_image || "/images/ajegunle-solar-dusk.jpg",
    readTime: row.read_time || "4 min read",
  };
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const org = searchParams.get("org");

  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        let query = supabase.from("blog_posts").select("*").order("created_at", { ascending: false });
        if (org) {
          query = query.eq("organization_id", orgIdToUuid(org));
        }
        const { data, error } = await query;
        if (!error && data) {
          return NextResponse.json({ success: true, posts: data.map(mapBlogRow) }, { headers: corsHeaders });
        }
      }
    } catch (e) {
      console.error("Supabase GET blogs error:", e);
    }
  }

  return NextResponse.json({
    success: true,
    posts: db.getBlogPosts(org || undefined),
  }, { headers: corsHeaders });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const org = body.organizationId || "org-sanef";
        const prefix = org === "org-jossyshield" ? "JS-ART-" : "SAN-ART-";
        const seq = Math.floor(100 + Math.random() * 900);
        const title = body.title || "Untitled Article";
        const baseSlug = (body.slug || title)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
        const uniqueSlug = `${baseSlug || "article"}-${Date.now().toString().slice(-4)}`;

        const { data, error } = await supabase
          .from("blog_posts")
          .insert({
            organization_id: orgIdToUuid(org),
            ref_id: body.refId || `${prefix}${seq}`,
            title,
            slug: body.slug ? baseSlug : uniqueSlug,
            category: body.category || (org === "org-jossyshield" ? "Tactical Operations" : "Field Evidence"),
            author_name: body.author || (org === "org-jossyshield" ? "Capt. Tunde Bakare" : "SANEF Research Desk"),
            published_date: body.publishedDate || new Date().toISOString().slice(0, 10),
            status: body.status || "Published",
            is_featured: Boolean(body.featured),
            summary: body.excerpt || "",
            body_html: body.content || "",
            cover_image: body.coverImage || (org === "org-jossyshield" ? "/images/guard-shoulder.jpg" : "/images/ajegunle-solar-dusk.jpg"),
            read_time: body.readTime || "4 min read",
          })
          .select()
          .single();

        if (!error && data) {
          const mapped = mapBlogRow(data);
          return NextResponse.json({ success: true, blog: mapped, post: mapped }, { headers: corsHeaders });
        }
        // Retry once with unique slug if slug collision
        if (error && error.code === "23505") {
          const retry = await supabase
            .from("blog_posts")
            .insert({
              organization_id: orgIdToUuid(org),
              ref_id: body.refId || `${prefix}${seq}`,
              title,
              slug: uniqueSlug,
              category: body.category || (org === "org-jossyshield" ? "Tactical Operations" : "Field Evidence"),
              author_name: body.author || (org === "org-jossyshield" ? "Capt. Tunde Bakare" : "SANEF Research Desk"),
              published_date: body.publishedDate || new Date().toISOString().slice(0, 10),
              status: body.status || "Published",
              is_featured: Boolean(body.featured),
              summary: body.excerpt || "",
              body_html: body.content || "",
              cover_image: body.coverImage || (org === "org-jossyshield" ? "/images/guard-shoulder.jpg" : "/images/ajegunle-solar-dusk.jpg"),
              read_time: body.readTime || "4 min read",
            })
            .select()
            .single();
          if (!retry.error && retry.data) {
            const mapped = mapBlogRow(retry.data);
            return NextResponse.json({ success: true, blog: mapped, post: mapped }, { headers: corsHeaders });
          }
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400, headers: corsHeaders });
        }
      }
    }

    const created = db.createBlogPost(body);
    return NextResponse.json({ success: true, blog: created, post: created }, { headers: corsHeaders });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 400, headers: corsHeaders });
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;
    if (!id) {
      return NextResponse.json({ success: false, error: "Missing id" }, { status: 400, headers: corsHeaders });
    }

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const patch: Record<string, any> = { updated_at: new Date().toISOString() };
        if (updates.organizationId !== undefined) patch.organization_id = orgIdToUuid(updates.organizationId);
        if (updates.title !== undefined) patch.title = updates.title;
        if (updates.slug !== undefined) patch.slug = updates.slug;
        if (updates.category !== undefined) patch.category = updates.category;
        if (updates.author !== undefined) patch.author_name = updates.author;
        if (updates.publishedDate !== undefined) patch.published_date = updates.publishedDate;
        if (updates.status !== undefined) patch.status = updates.status;
        if (updates.featured !== undefined) patch.is_featured = Boolean(updates.featured);
        if (updates.excerpt !== undefined) patch.summary = updates.excerpt;
        if (updates.content !== undefined) patch.body_html = updates.content;
        if (updates.coverImage !== undefined) patch.cover_image = updates.coverImage;
        if (updates.readTime !== undefined) patch.read_time = updates.readTime;

        const { data, error } = await supabase
          .from("blog_posts")
          .update(patch)
          .eq("id", id)
          .select()
          .single();

        if (!error && data) {
          const mapped = mapBlogRow(data);
          return NextResponse.json({ success: true, blog: mapped, post: mapped }, { headers: corsHeaders });
        }
        if (error) {
          return NextResponse.json({ success: false, error: error.message }, { status: 400, headers: corsHeaders });
        }
      }
    }

    const updated = db.updateBlogPost(id, updates);
    return NextResponse.json({ success: true, blog: updated, post: updated }, { headers: corsHeaders });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 400, headers: corsHeaders });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "Missing id" }, { status: 400, headers: corsHeaders });
    }

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const { error } = await supabase.from("blog_posts").delete().eq("id", id);
        if (!error) {
          return NextResponse.json({ success: true, deleted: true }, { headers: corsHeaders });
        }
        return NextResponse.json({ success: false, error: error.message }, { status: 400, headers: corsHeaders });
      }
    }

    const deleted = db.deleteBlogPost(id);
    return NextResponse.json({ success: true, deleted }, { headers: corsHeaders });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 400, headers: corsHeaders });
  }
}
