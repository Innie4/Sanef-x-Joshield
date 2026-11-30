"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Phone, Shield, Play, Volume2, Calendar, Clock } from "lucide-react";
import {
  SERVICE_PILLARS,
  CLIENT_TESTIMONIALS,
  getLiveServices,
  getLiveTestimonials,
  getLiveBlogPosts,
  getLiveMediaAssets,
  type ServicePillar,
  type ClientTestimonial,
  type JossyBlogPost,
} from "@/lib/data";

const FACTS = [
  { value: "98%", label: "on-time shift check-ins" },
  { value: "<15 min", label: "control-room response" },
  { value: "3", label: "cities: Lagos, Abuja, PH" },
];

const SHORT_TITLES: Record<string, { title: string; line: string }> = {
  security: { title: "Guarding", line: "Vetted guards for gates, lobbies and convoys." },
  consultancy: { title: "Site audits", line: "We find the gaps before someone else does." },
  training: { title: "Training", line: "Drills and certification for your own team." },
};

export default function HomePage() {
  const [pillars, setPillars] = useState<ServicePillar[]>(SERVICE_PILLARS);
  const [quote, setQuote] = useState<ClientTestimonial>(CLIENT_TESTIMONIALS[0]);
  const [heroMedia, setHeroMedia] = useState<any | null>(null);
  const [drillVideo, setDrillVideo] = useState<any | null>(null);
  const [dispatchAudio, setDispatchAudio] = useState<any | null>(null);
  const [briefings, setBriefings] = useState<JossyBlogPost[]>([]);

  useEffect(() => {
    async function load() {
      const s = await getLiveServices();
      setPillars(s);
      const t = await getLiveTestimonials();
      if (t.length > 0) setQuote(t[0]);

      // Load live media placements
      const hero = await getLiveMediaAssets("Home Hero Operations Banner");
      if (hero && hero.length > 0) setHeroMedia(hero[0]);

      const allMedia = await getLiveMediaAssets();
      const video = allMedia.find((m: any) => m.placement === "Guard Training Video Drill") ||
                    allMedia.find((m: any) => m.type === "Video");
      if (video) setDrillVideo(video);

      const audio = allMedia.find((m: any) => m.placement === "Control Room Audio Dispatch") ||
                    allMedia.find((m: any) => m.type === "Audio");
      if (audio) setDispatchAudio(audio);

      // Load live blog articles
      const blogList = await getLiveBlogPosts();
      if (blogList && blogList.length > 0) setBriefings(blogList.slice(0, 3));
    }
    load();
  }, []);

  return (
    <div className="bg-[#F8FAFC] text-[#0F172A]">
      {/* Hero: full-bleed photo or video, one line of copy */}
      <section className="relative isolate overflow-hidden bg-[#0B1120] text-white">
        {heroMedia?.format === "mp4" ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            src={heroMedia.url}
            className="absolute inset-0 -z-10 h-full w-full object-cover opacity-50"
          />
        ) : (
          <img
            src={heroMedia?.url || "/images/hero-commercial-guard.jpg"}
            alt="JossyShield officer checking visitor credentials at a commercial lobby"
            className="absolute inset-0 -z-10 h-full w-full object-cover object-[center_20%] opacity-60"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0B1120] via-[#0B1120]/80 to-transparent" />

        <div className="mx-auto flex min-h-[640px] max-w-[1200px] flex-col justify-end px-4 pb-14 pt-28 sm:px-6 lg:min-h-[720px] lg:px-8 lg:pb-16">
          <h1 className="font-condensed max-w-[820px] text-[64px] font-extrabold uppercase leading-[0.9] tracking-[-0.01em] sm:text-[96px] lg:text-[120px]">
            On post.
            <br />
            <span className="text-[#F59E0B]">Every shift.</span>
          </h1>
          <p className="mt-6 max-w-[440px] text-[17px] leading-[1.5] text-[#CBD5E1]">
            Licensed guards, site audits and security training for businesses across Nigeria.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/marketplace"
              className="inline-flex items-center gap-2 rounded-[4px] bg-[#B45309] px-6 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#92400E]"
            >
              Request guards
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="tel:+2348035520900"
              className="inline-flex items-center gap-2 rounded-[4px] border border-white/30 px-6 py-3.5 font-mono text-[14px] text-white transition-colors hover:bg-white/10"
            >
              <Phone className="h-4 w-4 text-[#F59E0B]" />
              +234 803 552 0900
            </a>
          </div>

          <dl className="mt-14 grid max-w-[760px] grid-cols-3 border-t border-white/15 pt-6">
            {FACTS.map((f) => (
              <div key={f.label}>
                <dt className="sr-only">{f.label}</dt>
                <dd className="whitespace-nowrap font-heading text-[24px] font-bold leading-none tabular-nums sm:text-[34px]">
                  {f.value}
                </dd>
                <p className="mt-2 text-[13px] text-[#94A3B8]">{f.label}</p>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Services: three photo rows, one line each */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-[36px] font-bold leading-[1.05] sm:text-[48px]">
            What we do
          </h2>

          <div className="mt-12 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
            {pillars.map((pillar, i) => {
              const copy = SHORT_TITLES[pillar.key] || { title: pillar.title, line: pillar.description || "" };
              return (
                <Link
                  key={pillar.key}
                  href={`/services#${pillar.key}`}
                  className="group grid grid-cols-12 items-center gap-4 py-6 sm:gap-8"
                >
                  <span className="col-span-2 font-mono text-[13px] text-[#64748B] sm:col-span-1">
                    0{i + 1}
                  </span>
                  <div className="col-span-10 sm:col-span-6">
                    <h3 className="font-heading text-[28px] font-bold leading-tight transition-colors group-hover:text-[#B45309] sm:text-[40px]">
                      {copy.title}
                    </h3>
                    <p className="mt-1 text-[15px] text-[#475569]">{copy.line}</p>
                  </div>
                  <div className="col-span-12 overflow-hidden rounded-[4px] sm:col-span-4">
                    <img
                      src={pillar.image}
                      alt={pillar.imageCaption}
                      className="aspect-[16/9] w-full object-cover grayscale transition duration-500 group-hover:scale-[1.03] group-hover:grayscale-0"
                    />
                  </div>
                  <ArrowUpRight className="hidden h-6 w-6 text-[#94A3B8] transition-colors group-hover:text-[#B45309] sm:col-span-1 sm:block sm:justify-self-end" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* One client voice */}
      <section className="bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-8">
          <blockquote>
            <p className="font-heading text-[26px] font-semibold leading-[1.3] sm:text-[34px]">
              “Shift handovers run to the minute. We never have to chase a supervisor.”
            </p>
            <footer className="mt-8 flex items-center justify-between gap-4 border-t border-[#E2E8F0] pt-5 text-[14px]">
              <span>
                <span className="font-semibold">{quote.clientName}</span>
                <span className="text-[#475569]"> · {quote.role}, {quote.organisation}</span>
              </span>
              <Link href="/testimonials" className="shrink-0 font-semibold hover:text-[#B45309]">
                More clients →
              </Link>
            </footer>
          </blockquote>
        </div>
      </section>

      {/* Operational Video & Audio Briefings Showcase */}
      {(drillVideo || dispatchAudio) && (
        <section className="border-t border-[#E2E8F0] bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-[#E2E8F0] pb-6">
              <div>
                <p className="font-mono text-[12px] font-bold uppercase tracking-wider text-[#B45309]">
                  Live Field Evidence & Comms
                </p>
                <h2 className="mt-1 font-heading text-[32px] font-extrabold uppercase text-[#0F172A]">
                  Tactical Drills & Audio Dispatches
                </h2>
              </div>
              <p className="max-w-[420px] text-[13px] text-[#475569]">
                Live media synced from our Central Operations Command in Ikeja, recording guard drills and radio communications.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Tactical Video Drill */}
              {drillVideo && (
                <div className="rounded-[4px] border border-[#E2E8F0] bg-[#0F172A] p-4 text-white lg:col-span-7 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3 text-[12px]">
                      <span className="flex items-center gap-1.5 font-bold uppercase text-[#F59E0B]">
                        <Play className="h-4 w-4" /> Operational Video Drill
                      </span>
                      <span className="font-mono text-[#94A3B8]">{drillVideo.placement}</span>
                    </div>
                    <div className="aspect-[16/9] w-full overflow-hidden rounded bg-black">
                      <video
                        controls
                        playsInline
                        preload="metadata"
                        src={drillVideo.url}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                  <div className="mt-4 border-t border-white/10 pt-3">
                    <p className="font-heading text-[16px] font-bold text-white">{drillVideo.title}</p>
                    <p className="text-[12px] text-[#94A3B8] mt-1">{drillVideo.description || "Field drill telemetry and gate protocol verification."}</p>
                  </div>
                </div>
              )}

              {/* Radio Dispatch Audio */}
              {dispatchAudio && (
                <div className="rounded-[4px] border border-[#E2E8F0] bg-[#F8FAFC] p-6 lg:col-span-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-[12px] font-bold uppercase text-[#B45309]">
                      <Volume2 className="h-4 w-4" />
                      <span>Control Room Audio Dispatch</span>
                    </div>
                    <h3 className="mt-2 font-heading text-[20px] font-bold text-[#0F172A]">
                      {dispatchAudio.title || "Live Shift Handover Dispatch"}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-[#475569]">
                      {dispatchAudio.description || "Direct audio log from our 24/7 central watch floor recording shift status calls and gate clearance."}
                    </p>

                    <div className="mt-6 rounded-[4px] border border-[#E2E8F0] bg-white p-4 shadow-sm">
                      <p className="font-mono text-[11px] font-medium text-[#64748B] mb-2 uppercase">
                        Active Channel: Radio Desk Alpha · {dispatchAudio.fileName}
                      </p>
                      <audio controls src={dispatchAudio.url} className="w-full h-9" />
                    </div>
                  </div>

                  <div className="mt-6 border-t border-[#E2E8F0] pt-4 text-[12px] text-[#64748B] flex items-center justify-between">
                    <span>Format: {dispatchAudio.format || "MP3"} · {dispatchAudio.fileSize}</span>
                    <span className="font-mono text-[#B45309]">Verified SOP</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Latest Intelligence & Blog Dispatches */}
      {briefings.length > 0 && (
        <section className="py-20 lg:py-24 bg-[#F8FAFC]">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[#E2E8F0] pb-6">
              <div>
                <p className="font-mono text-[12px] font-bold uppercase tracking-wider text-[#B45309]">
                  Intelligence & Field Dispatches
                </p>
                <h2 className="mt-1 font-heading text-[32px] font-extrabold uppercase text-[#0F172A]">
                  Latest Operational Briefings
                </h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1 font-bold text-[14px] text-[#B45309] hover:text-[#92400E]"
              >
                View all dispatches <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {briefings.map((b) => (
                <article
                  key={b.id}
                  className="flex flex-col justify-between overflow-hidden rounded-[4px] border border-[#E2E8F0] bg-white shadow-sm hover:border-[#CBD5E1] transition-colors"
                >
                  <div>
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#0F172A]">
                      <img
                        src={b.coverImage || "/images/guard-shoulder.jpg"}
                        alt={b.title}
                        className="h-full w-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="rounded bg-[#FEF3C7] px-2 py-0.5 font-bold uppercase text-[#92400E]">
                          {b.category}
                        </span>
                        <span className="font-mono text-[#64748B]">{b.publishedDate}</span>
                      </div>
                      <h3 className="mt-3 font-heading text-[18px] font-bold leading-snug text-[#0F172A]">
                        <Link href={`/blog/${b.slug}`} className="hover:text-[#B45309] transition-colors">
                          {b.title}
                        </Link>
                      </h3>
                      <p className="mt-2 text-[13px] leading-relaxed text-[#475569] line-clamp-2">
                        {b.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#E2E8F0] px-5 py-3 text-[12px]">
                    <span className="text-[#64748B] font-medium">{b.author}</span>
                    <Link
                      href={`/blog/${b.slug}`}
                      className="font-bold text-[#B45309] hover:text-[#92400E] inline-flex items-center gap-1"
                    >
                      Read Briefing <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Closing CTA */}
      <section className="bg-[#0F172A] text-white">
        <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-8 px-4 py-16 sm:px-6 lg:flex-row lg:items-end lg:px-8 lg:py-20">
          <h2 className="font-condensed text-[48px] font-extrabold uppercase leading-[0.92] sm:text-[72px]">
            Need guards
            <br />
            this week?
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/marketplace"
              className="inline-flex items-center gap-2 rounded-[4px] bg-[#B45309] px-6 py-3.5 text-[15px] font-semibold hover:bg-[#92400E]"
            >
              Get a quote
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="https://wa.me/2348035520900"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-[4px] border border-white/30 px-6 py-3.5 text-[15px] font-semibold hover:bg-white/10"
            >
              WhatsApp us
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
