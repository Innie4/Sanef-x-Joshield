"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Shield, Calendar, Clock, User, FileText } from "lucide-react";
import { JOSSY_BLOG_POSTS, getLiveBlogPosts, type JossyBlogPost } from "@/lib/data";

export default function BlogPage() {
  const [posts, setPosts] = useState<JossyBlogPost[]>(JOSSY_BLOG_POSTS);
  const [category, setCategory] = useState("All");
  const categories = ["All", "Tactical Operations", "Corporate Security", "Risk Intelligence", "Guard Protocol"];

  useEffect(() => {
    getLiveBlogPosts().then((live) => {
      if (live && live.length > 0) {
        setPosts(live);
      }
    });
  }, []);

  const filtered =
    category === "All"
      ? posts
      : posts.filter((p) => p.category === category);

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="bg-[#F8FAFC] py-12 lg:py-16 text-[#0F172A]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="border-b border-[#E2E8F0] pb-8">
          <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em] text-[#B45309]">
            <Shield className="h-4 w-4" />
            <span>Operational Intelligence & Briefings</span>
          </div>
          <h1 className="mt-2 font-heading text-[36px] font-extrabold uppercase tracking-tight text-[#0F172A] sm:text-[46px]">
            Security Field Dispatches & SOPs
          </h1>
          <p className="mt-3 max-w-[700px] text-[16px] leading-relaxed text-[#475569]">
            Tactical security advisories, perimeter audit lessons, and physical risk management protocols authored by JossyShield operations commanders and site auditors.
          </p>

          {/* Category Filters */}
          <div className="mt-6 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-[4px] px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                  category === cat
                    ? "bg-[#0F172A] text-white"
                    : "border border-[#CBD5E1] bg-white text-[#475569] hover:border-[#0F172A] hover:text-[#0F172A]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Featured Story */}
        {featured ? (
          <article className="mt-10 grid grid-cols-1 overflow-hidden rounded-[4px] border border-[#E2E8F0] bg-white shadow-sm lg:grid-cols-12">
            <div className="aspect-[16/10] bg-[#0F172A] lg:col-span-7 lg:aspect-auto relative min-h-[300px]">
              <img
                src={featured.coverImage || "/images/guard-shoulder.jpg"}
                alt={featured.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute top-4 left-4">
                <span className="rounded-[4px] bg-[#0F172A]/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                  Featured Briefing
                </span>
              </div>
            </div>
            <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[12px]">
                  <span className="rounded-[4px] bg-[#FEF3C7] px-2 py-0.5 font-bold uppercase text-[#92400E]">
                    {featured.category}
                  </span>
                  <span className="font-mono text-[#64748B] flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> {featured.publishedDate}
                  </span>
                  <span className="font-mono text-[#64748B] flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {featured.readTime || "5 min read"}
                  </span>
                </div>
                <h2 className="mt-4 font-heading text-[26px] font-bold leading-snug text-[#0F172A] sm:text-[30px]">
                  <Link href={`/blog/${featured.slug}`} className="hover:text-[#B45309] transition-colors">
                    {featured.title}
                  </Link>
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#475569]">
                  {featured.excerpt}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#E2E8F0] pt-4 text-[13px]">
                <div className="flex items-center gap-2 text-[#475569]">
                  <User className="h-4 w-4 text-[#B45309]" />
                  <span className="font-semibold text-[#0F172A]">{featured.author}</span>
                </div>
                <Link
                  href={`/blog/${featured.slug}`}
                  className="inline-flex items-center gap-1.5 font-bold text-[#B45309] hover:text-[#92400E]"
                >
                  Read Briefing <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </article>
        ) : (
          <div className="mt-12 rounded-[4px] border border-dashed border-[#CBD5E1] p-12 text-center text-[#64748B]">
            <FileText className="mx-auto h-8 w-8 text-[#94A3B8]" />
            <p className="mt-2 text-[15px] font-semibold text-[#0F172A]">No Briefings Available</p>
            <p className="mt-1 text-[13px]">Check back shortly for tactical dispatches and risk advisories.</p>
          </div>
        )}

        {/* Remaining Articles Grid */}
        {rest.length > 0 && (
          <div className="mt-12">
            <h3 className="font-heading text-[20px] font-bold uppercase tracking-tight text-[#0F172A] mb-6">
              More Operational Briefings
            </h3>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {rest.map((post) => (
                <article
                  key={post.id}
                  className="flex flex-col justify-between overflow-hidden rounded-[4px] border border-[#E2E8F0] bg-white shadow-sm hover:border-[#CBD5E1] transition-colors"
                >
                  <div>
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#0F172A]">
                      <img
                        src={post.coverImage || "/images/guard-shoulder.jpg"}
                        alt={post.title}
                        className="h-full w-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="rounded bg-[#F1F5F9] px-2 py-0.5 font-bold uppercase text-[#475569]">
                          {post.category}
                        </span>
                        <span className="font-mono text-[#64748B]">{post.publishedDate}</span>
                      </div>
                      <h4 className="mt-2.5 font-heading text-[18px] font-bold leading-snug text-[#0F172A]">
                        <Link href={`/blog/${post.slug}`} className="hover:text-[#B45309] transition-colors">
                          {post.title}
                        </Link>
                      </h4>
                      <p className="mt-2 text-[13px] leading-relaxed text-[#475569] line-clamp-3">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#E2E8F0] px-5 py-3 text-[12px]">
                    <span className="text-[#64748B] font-medium">{post.author}</span>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="font-bold text-[#B45309] hover:text-[#92400E] inline-flex items-center gap-1"
                    >
                      Read <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
