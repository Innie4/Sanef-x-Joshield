"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, BookOpen } from "lucide-react";
import { SANEF_BLOG_POSTS, getLiveBlogPosts, type BlogArticle } from "@/lib/data";

export default function BlogArticlePage() {
  const params = useParams();
  const slug = params?.slug as string;
  const [article, setArticle] = useState<BlogArticle | null>(() => {
    return SANEF_BLOG_POSTS.find((p) => p.slug === slug) || null;
  });

  useEffect(() => {
    getLiveBlogPosts().then((posts) => {
      const found = posts.find((p) => p.slug === slug);
      if (found) setArticle(found);
    });
  }, [slug]);

  if (!article) {
    return (
      <div className="bg-[#FAF8F5] py-20 text-[#1C1917]">
        <div className="mx-auto max-w-[780px] px-4 text-center">
          <BookOpen className="mx-auto h-12 w-12 text-[#A8A29E]" />
          <h1 className="mt-4 font-serif text-[28px] font-medium text-[#1C1917]">
            Dispatch Not Found
          </h1>
          <p className="mt-2 text-[15px] text-[#57534E]">
            The requested field report may have been archived or is currently in draft.
          </p>
          <div className="mt-6">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#143326]"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Field Notes
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <article className="bg-[#FAF8F5] py-12 lg:py-16">
      <div className="mx-auto max-w-[780px] px-4 sm:px-6">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 rounded-full border border-[#E7E5E4] bg-white px-4 py-2 text-[13px] font-semibold text-[#1C1917] hover:border-[#1B4332]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Field Notes
        </Link>

        <header className="mt-8 border-b border-[#E7E5E4] pb-8">
          <div className="flex flex-wrap items-center gap-2 text-[12px]">
            <span className="rounded-full border border-[#1B4332]/20 bg-[#1B4332]/5 px-2.5 py-0.5 font-semibold text-[#1B4332]">
              {article.category}
            </span>
            <span className="font-mono text-[#57534E]">{article.publishedDate}</span>
            <span className="text-[#D6D3D1]">·</span>
            <span className="text-[#57534E]">{article.readTime}</span>
          </div>
          <h1 className="mt-4 font-serif text-[34px] font-medium leading-[1.12] tracking-[-0.02em] text-[#1C1917] sm:text-[44px]">
            {article.title}
          </h1>
          <p className="mt-4 text-[14px] text-[#57534E]">
            By <strong className="text-[#1C1917]">{article.author}</strong> · {article.authorRole}
          </p>
        </header>

        <figure className="mt-8 overflow-hidden rounded-[10px] border border-[#E7E5E4] bg-white">
          <div className="aspect-[16/10] bg-[#E7E5E4]">
            <img
              src={article.coverImage}
              alt={article.title}
              className="h-full w-full object-cover"
            />
          </div>
          <figcaption className="border-t border-[#E7E5E4] px-4 py-3 text-[12px] text-[#57534E]">
            {article.coverCaption || `${article.title} · Field Documentation`}
          </figcaption>
        </figure>

        <div className="mt-8 space-y-6 text-[16px] leading-[1.8] text-[#1C1917]">
          {article.body.map((para, idx) => {
            const imgMatch = para.trim().match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
            if (imgMatch) {
              return (
                <figure key={idx} className="my-6 overflow-hidden rounded-[10px] border border-[#E7E5E4] bg-white">
                  <div className="aspect-[16/10] bg-[#E7E5E4]">
                    <img src={imgMatch[2]} alt={imgMatch[1] || article.title} className="h-full w-full object-cover" />
                  </div>
                  {imgMatch[1] && (
                    <figcaption className="border-t border-[#E7E5E4] px-4 py-2.5 text-[12px] text-[#57534E]">
                      {imgMatch[1]}
                    </figcaption>
                  )}
                </figure>
              );
            }
            return <p key={idx}>{para}</p>;
          })}
        </div>

        <div className="mt-12 rounded-[10px] border border-[#E7E5E4] bg-white p-6 sm:p-8">
          <h2 className="font-serif text-[22px] font-medium text-[#1C1917]">
            Support transparent community evidence
          </h2>
          <p className="mt-2 text-[14px] leading-relaxed text-[#57534E]">
            Every SANEF solar pole, crossing marshal post, and youth mediation bench is audited in
            the open. You can fund the next installation directly.
          </p>
          <div className="mt-5">
            <Link
              href="/donate"
              className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-6 py-3 text-[14px] font-semibold text-[#FAF8F5] hover:bg-[#143326]"
            >
              Fund a solar pole
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
