"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Shield, Calendar, Clock, User, Share2 } from "lucide-react";
import { JOSSY_BLOG_POSTS, getLiveBlogPosts, type JossyBlogPost } from "@/lib/data";

export default function BlogPostDetail() {
  const params = useParams();
  const slug = params?.slug as string;
  const [post, setPost] = useState<JossyBlogPost | null>(() => {
    return JOSSY_BLOG_POSTS.find((p) => p.slug === slug || p.refId.toLowerCase() === slug) || null;
  });

  useEffect(() => {
    getLiveBlogPosts().then((posts) => {
      const found = posts.find((p) => p.slug === slug || p.refId.toLowerCase() === slug);
      if (found) setPost(found);
    });
  }, [slug]);

  if (!post) {
    return (
      <div className="bg-[#F8FAFC] py-20 text-[#0F172A]">
        <div className="mx-auto max-w-[800px] px-4 text-center">
          <Shield className="mx-auto h-12 w-12 text-[#94A3B8]" />
          <h1 className="mt-4 font-heading text-[28px] font-bold uppercase text-[#0F172A]">
            Briefing Not Found
          </h1>
          <p className="mt-2 text-[15px] text-[#475569]">
            The requested tactical dispatch may have been updated, archived, or is currently in draft.
          </p>
          <div className="mt-6">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 rounded-[4px] bg-[#0F172A] px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#1E293B]"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Operational Briefings
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <article className="bg-[#F8FAFC] py-12 lg:py-16 text-[#0F172A]">
      <div className="mx-auto max-w-[860px] px-4 sm:px-6 lg:px-8">
        {/* Back Link */}
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 font-semibold text-[13px] text-[#475569] hover:text-[#0F172A] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> All Briefings
        </Link>

        {/* Header Metadata */}
        <div className="mt-6">
          <div className="flex flex-wrap items-center gap-2 text-[12px]">
            <span className="rounded-[4px] bg-[#FEF3C7] px-2.5 py-0.5 font-bold uppercase text-[#92400E]">
              {post.category}
            </span>
            <span className="font-mono text-[#64748B] flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" /> {post.publishedDate}
            </span>
            <span className="font-mono text-[#64748B] flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> {post.readTime || "5 min read"}
            </span>
            <span className="font-mono text-[11px] text-[#94A3B8] border border-[#CBD5E1] rounded px-1.5 py-0.5">
              Ref: {post.refId}
            </span>
          </div>

          <h1 className="mt-4 font-heading text-[32px] font-extrabold leading-tight text-[#0F172A] sm:text-[42px]">
            {post.title}
          </h1>

          <p className="mt-4 text-[18px] leading-relaxed text-[#475569] font-medium border-l-2 border-[#B45309] pl-4 italic">
            {post.excerpt}
          </p>

          <div className="mt-6 flex items-center justify-between border-y border-[#E2E8F0] py-4 text-[13px]">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F172A] text-white">
                <User className="h-4 w-4 text-[#F59E0B]" />
              </div>
              <div>
                <p className="font-bold text-[#0F172A]">{post.author}</p>
                <p className="text-[12px] text-[#64748B]">JossyShield Operations Directorate</p>
              </div>
            </div>
          </div>
        </div>

        {/* Cover Image */}
        {post.coverImage && (
          <div className="mt-8 overflow-hidden rounded-[4px] border border-[#E2E8F0] bg-[#0F172A]">
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full object-cover max-h-[460px]"
            />
          </div>
        )}

        {/* Article Body Content */}
        <div className="mt-10 space-y-6 text-[16px] leading-[1.75] text-[#334155]">
          {(post.content || "").split("\n\n").map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        {/* Footer Call to Action */}
        <div className="mt-12 rounded-[4px] border border-[#E2E8F0] bg-white p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="font-heading text-[18px] font-bold uppercase text-[#0F172A]">
                Request a Security Consultation
              </p>
              <p className="text-[14px] text-[#475569] mt-1">
                Have questions about perimeter audits or guard operations for your facility?
              </p>
            </div>
            <Link
              href="/marketplace"
              className="inline-flex shrink-0 items-center justify-center rounded-[4px] bg-[#B45309] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#92400E] transition-colors"
            >
              Contact Advisory Desk
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
