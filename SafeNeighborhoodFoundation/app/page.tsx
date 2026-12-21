"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Play, Volume2, Calendar } from "lucide-react";
import {
  SANEF_PROJECTS,
  SANEF_PARTNERS,
  SANEF_TESTIMONIALS,
  getLiveProjects,
  getLivePartners,
  getLiveBlogPosts,
  getLiveMediaAssets,
  type SANEFProjectRecord,
  type PartnerProfile,
  type BlogArticle,
} from "@/lib/data";

const SHORT_TITLES: Record<string, string> = {
  "ajegunle-orile-solar-corridor": "Solar lights on the school route",
  "kafanchan-youth-mediation-bench": "Youth mediators & trades",
  "mushin-primary-school-safe-crossings": "Safe school crossings",
  "makoko-waterfront-emergency-radio": "Waterfront radio watch",
};

const NUMBERS = [
  { value: "5", label: "core safety & justice pillars" },
  { value: "255+", label: "inmates & residents reached" },
  { value: "4", label: "institutional & donor partners" },
];

export default function HomePage() {
  const [projects, setProjects] = useState<SANEFProjectRecord[]>([]);
  const [partners, setPartners] = useState<PartnerProfile[]>([]);
  const [heroMedia, setHeroMedia] = useState<any | null>(null);
  const [reelVideo, setReelVideo] = useState<any | null>(null);
  const [fieldAudio, setFieldAudio] = useState<any | null>(null);
  const [recentArticles, setRecentArticles] = useState<BlogArticle[]>([]);
  const voice = SANEF_TESTIMONIALS[0];

  useEffect(() => {
    async function load() {
      const p = await getLiveProjects();
      setProjects(p.slice(0, 3));
      const parts = await getLivePartners();
      setPartners(parts);

      // Load live media placements
      const heroBanner = await getLiveMediaAssets("Hero Banner");
      const heroDoc = heroBanner && heroBanner.length > 0 ? heroBanner : await getLiveMediaAssets("Home Hero Documentary");
      if (heroDoc && heroDoc.length > 0) setHeroMedia(heroDoc[0]);

      const allMedia = await getLiveMediaAssets();
      const video = allMedia.find((m: any) => m.placement === "Documentary Video Reel") ||
                    allMedia.find((m: any) => m.type === "Video");
      if (video) setReelVideo(video);

      const audio = allMedia.find((m: any) => m.placement === "Community Audio Dispatch") ||
                    allMedia.find((m: any) => m.type === "Audio");
      if (audio) setFieldAudio(audio);

      // Load live blog articles
      const articles = await getLiveBlogPosts();
      if (articles && articles.length > 0) setRecentArticles(articles.slice(0, 3));
    }
    load();
  }, []);

  return (
    <div className="bg-[#FAF8F5] text-[#1C1917]">
      {/* Hero: big statement with an inline photo pill */}
      <section className="mx-auto max-w-[1200px] px-4 pb-10 pt-16 sm:px-6 lg:px-8 lg:pt-24">
        <h1 className="text-[52px] font-bold leading-[0.98] tracking-[-0.045em] sm:text-[84px] lg:text-[112px]">
          Safer streets,
          <br />
          <span className="inline-flex items-center gap-3 sm:gap-5">
            <span
              aria-hidden
              className="inline-block h-[0.72em] w-[1.6em] rounded-full bg-cover bg-center align-middle"
              style={{ backgroundImage: "url(https://hgziutdrwiugtzzbvipe.supabase.co/storage/v1/object/public/media/org-sanef/1797784289138_rally_2_coalition.jpg)" }}
            />
            <span className="font-accent font-normal italic tracking-[-0.02em] text-[#1B4332]">
              built
            </span>
          </span>{" "}
          by neighbours.
        </h1>

        <div className="mt-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <p className="max-w-[480px] text-[18px] leading-[1.5] text-[#57534E]">
            Advancing community safety, accountable governance, and justice sector reform (ACJL)
            across Akwa Ibom State and the Niger Delta region.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/donate"
              className="inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-7 py-3.5 text-[15px] font-semibold text-[#FAF8F5] hover:bg-[#143326]"
            >
              Partner & Donate
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/about#organogram"
              className="inline-flex items-center rounded-full border border-[#1C1917]/20 px-7 py-3.5 text-[15px] font-semibold hover:border-[#1B4332] hover:text-[#1B4332]"
            >
              About SANEF & Organogram
            </Link>
          </div>
        </div>
      </section>

      {/* Wide photo with numbers sitting on it */}
      <section className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <figure className="relative overflow-hidden rounded-[20px]">
          {heroMedia?.format === "mp4" ? (
            <video
              autoPlay
              loop
              muted
              playsInline
              src={heroMedia.url}
              className="aspect-[4/5] w-full object-cover sm:aspect-[21/9]"
            />
          ) : (
            <img
              src={heroMedia?.url || "https://hgziutdrwiugtzzbvipe.supabase.co/storage/v1/object/public/media/org-sanef/1797784287013_rally_1_banner.jpg"}
              alt={heroMedia?.description || "Safe Neighbourhood Foundation (SANEF) and Akwa Ibom State ACJL Working Group community safety and justice reform outreach"}
              className="aspect-[4/5] w-full object-cover sm:aspect-[21/9]"
            />
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-6 pb-6 pt-24 sm:px-10 sm:pb-8">
            <dl className="grid grid-cols-3 gap-4 text-white">
              {NUMBERS.map((n) => (
                <div key={n.label}>
                  <dd className="text-[30px] font-bold leading-none tracking-[-0.03em] tabular-nums sm:text-[52px]">
                    {n.value}
                  </dd>
                  <dt className="mt-2 text-[13px] text-white/80 sm:text-[15px]">{n.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </figure>
      </section>

      {/* Projects: image-led, title only */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-[36px] font-bold leading-none sm:text-[52px]">Our work</h2>
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-1 text-[15px] font-semibold text-[#1B4332] hover:underline"
            >
              All projects <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {projects.map((p) => (
              <Link key={p.slug} href={`/portfolio?project=${p.slug}`} className="group">
                <div className="overflow-hidden rounded-[16px]">
                  <img
                    src={p.coverImage}
                    alt={p.title}
                    className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-4 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[21px] font-semibold leading-snug tracking-[-0.02em]">
                      {SHORT_TITLES[p.slug] ?? p.title}
                    </h3>
                    <p className="mt-1 text-[14px] text-[#57534E]">{p.location}</p>
                  </div>
                  <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-[#A8A29E] transition-colors group-hover:text-[#1B4332]" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* One voice */}
      <section className="bg-[#1B4332] text-[#FAF8F5]">
        <div className="mx-auto max-w-[960px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <blockquote>
            <p className="text-[28px] font-semibold leading-[1.25] tracking-[-0.025em] sm:text-[40px]">
              “I used to shut my clinic at 6pm. Now mothers walk past safely after 8.”
            </p>
            <footer className="mt-8 text-[15px] text-[#FAF8F5]/75">
              {voice.author} · {voice.role}
            </footer>
          </blockquote>
        </div>
      </section>

      {/* Partners: names only */}
      <section className="border-b border-[#E7E5E4] py-10">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-10 gap-y-3 px-4 sm:px-6 lg:px-8">
          <span className="text-[14px] text-[#57534E]">With</span>
          {partners.map((p) => (
            <Link
              key={p.slug}
              href="/partnerships"
              className="text-[16px] font-semibold tracking-[-0.01em] text-[#44403C] hover:text-[#1B4332]"
            >
              {p.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Field Documentary Video & Audio Dispatches Showcase */}
      {(reelVideo || fieldAudio) && (
        <section className="border-t border-[#E7E5E4] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-[#E7E5E4] pb-6">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
                  Live Media Evidence
                </p>
                <h2 className="mt-1 font-serif text-[32px] font-medium leading-[1.1] text-[#1C1917] sm:text-[40px]">
                  Documentary Reels & Field Audio
                </h2>
              </div>
              <p className="max-w-[420px] text-[14px] text-[#57534E]">
                Direct field recordings and community dispatches managed through our shared content registry.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Field Documentary Video */}
              {reelVideo && (
                <div className="rounded-[16px] border border-[#E7E5E4] bg-[#1C1917] p-5 text-white lg:col-span-7 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3 text-[12px]">
                      <span className="flex items-center gap-1.5 font-semibold text-[#86EFAC]">
                        <Play className="h-4 w-4" /> Field Video Reel
                      </span>
                      <span className="font-mono text-[#A8A29E]">{reelVideo.placement}</span>
                    </div>
                    <div className="aspect-[16/9] w-full overflow-hidden rounded-[8px] bg-black">
                      <video
                        controls
                        playsInline
                        preload="metadata"
                        src={reelVideo.url}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                  <div className="mt-4 border-t border-white/10 pt-3">
                    <p className="font-serif text-[18px] font-medium text-white">{reelVideo.title}</p>
                    <p className="text-[13px] text-[#D6D3D1] mt-1">{reelVideo.description || "Field documentation of night lighting audits."}</p>
                  </div>
                </div>
              )}

              {/* Community Audio Dispatch */}
              {fieldAudio && (
                <div className="rounded-[16px] border border-[#E7E5E4] bg-[#FAF8F5] p-6 lg:col-span-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-[12px] font-semibold uppercase text-[#1B4332]">
                      <Volume2 className="h-4 w-4" />
                      <span>Community Audio Dispatch</span>
                    </div>
                    <h3 className="mt-3 font-serif text-[24px] font-medium text-[#1C1917]">
                      {fieldAudio.title || "Ajegunle Night Watch Radio Check"}
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-[#57534E]">
                      {fieldAudio.description || "Voice report from parent crossing marshals and local market committee coordinators."}
                    </p>

                    <div className="mt-6 rounded-[10px] border border-[#E7E5E4] bg-white p-4 shadow-sm">
                      <p className="font-mono text-[11px] font-semibold text-[#78716C] mb-2 uppercase">
                        Recording: {fieldAudio.fileName}
                      </p>
                      <audio controls src={fieldAudio.url} className="w-full h-9" />
                    </div>
                  </div>

                  <div className="mt-6 border-t border-[#E7E5E4] pt-4 text-[12px] text-[#78716C] flex items-center justify-between">
                    <span>Format: {fieldAudio.format || "MP3"} · {fieldAudio.fileSize}</span>
                    <span className="font-mono text-[#1B4332] font-semibold">Verified Field Voice</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Recent Field Notes & Journal Articles */}
      {recentArticles.length > 0 && (
        <section className="py-20 lg:py-24 bg-[#FAF8F5]">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[#E7E5E4] pb-6">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
                  Journal & Evaluation
                </p>
                <h2 className="mt-1 font-serif text-[32px] font-medium leading-[1.1] text-[#1C1917] sm:text-[40px]">
                  Recent Field Notes
                </h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1 font-semibold text-[15px] text-[#1B4332] hover:text-[#C85A32]"
              >
                Read all articles <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {recentArticles.map((art) => (
                <article
                  key={art.slug}
                  className="flex flex-col justify-between overflow-hidden rounded-[12px] border border-[#E7E5E4] bg-white shadow-sm hover:border-[#1B4332]/30 transition-colors"
                >
                  <div>
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#E7E5E4]">
                      <img
                        src={art.coverImage || "/images/ajegunle-solar-dusk.jpg"}
                        alt={art.title}
                        className="h-full w-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="rounded-full bg-[#1B4332]/10 px-2.5 py-0.5 font-semibold text-[#1B4332]">
                          {art.category}
                        </span>
                        <span className="font-mono text-[#78716C]">{art.publishedDate}</span>
                      </div>
                      <h3 className="mt-3 font-serif text-[20px] font-medium leading-snug text-[#1C1917]">
                        <Link href={`/blog/${art.slug}`} className="hover:text-[#1B4332] transition-colors">
                          {art.title}
                        </Link>
                      </h3>
                      <p className="mt-2 text-[13px] leading-relaxed text-[#57534E] line-clamp-2">
                        {art.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#E7E5E4] px-5 py-3 text-[12px]">
                    <span className="text-[#78716C] font-medium">{art.author}</span>
                    <Link
                      href={`/blog/${art.slug}`}
                      className="font-semibold text-[#1B4332] hover:text-[#C85A32] inline-flex items-center gap-1"
                    >
                      Read note <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Donate */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-end lg:px-8">
          <h2 className="max-w-[720px] text-[44px] font-bold leading-[1] tracking-[-0.04em] sm:text-[72px]">
            Support{" "}
            <span className="font-accent font-normal italic text-[#1B4332]">one</span> more safety & justice outreach.
          </h2>
          <Link
            href="/donate"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-[#C85A32] px-7 py-4 text-[15px] font-semibold text-white hover:bg-[#AE4B27] lg:self-auto"
          >
            Support our work
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
