"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";

export interface OrganogramNode {
  id: string;
  roleTitle: string;
  holderName: string;
  tier: string;
  headshotUrl: string;
  description: string;
  accentColor: string;
}

const DEFAULT_NODES: OrganogramNode[] = [
  {
    id: "board_of_trustees",
    roleTitle: "Board of Trustees",
    holderName: "Board of Trustees (Governance Council)",
    tier: "Governance",
    headshotUrl: "/images/sanef-logo.png",
    description:
      "Provides independent fiduciary oversight, institutional governance, safeguarding compliance, and strategic policy direction for Safe Neighbourhood Foundation across Akwa Ibom State and the Niger Delta.",
    accentColor: "#E53935",
  },
  {
    id: "executive_director",
    roleTitle: "Executive Director",
    holderName: "DCP Joseph A. Udoh, PSC (Rtd), PhD",
    tier: "Executive",
    headshotUrl: "/images/sanef-logo.png",
    description:
      "Founder and Executive Director. A retired Deputy Commissioner of Police and former head of the State Criminal Investigation Department (SCID) Akwa Ibom State, leading intelligence-informed security programming, ACJL justice sector reform, and multi-stakeholder peacebuilding.",
    accentColor: "#3949AB",
  },
  {
    id: "programme_officers",
    roleTitle: "Programme Officers",
    holderName: "Programmes & Field Operations Desk",
    tier: "Operations",
    headshotUrl: "/images/sanef-logo.png",
    description:
      "Design and execute community security interventions, ACJL & VAPP sensitisation workshops, school substance-abuse prevention campaigns, and townhall stakeholder dialogues.",
    accentColor: "#7B3F6C",
  },
  {
    id: "me_officers",
    roleTitle: "Monitoring & Evaluation Officers",
    holderName: "M&E, Research & Evidence Unit",
    tier: "Operations",
    headshotUrl: "/images/sanef-logo.png",
    description:
      "Conduct conflict mapping, situational analysis, security baseline surveys, and independent tracking of justice-sector and community safety intervention outcomes.",
    accentColor: "#7B3F6C",
  },
  {
    id: "finance_officers",
    roleTitle: "Finance Officers",
    holderName: "Finance, Grants & Accountability Unit",
    tier: "Operations",
    headshotUrl: "/images/sanef-logo.png",
    description:
      "Manage institutional grants, donor compliance, transparent financial reconciliation, and victim-support and legal-aid fund disbursements.",
    accentColor: "#7B3F6C",
  },
  {
    id: "admin_officers",
    roleTitle: "Admin Officers",
    holderName: "Secretariat & Administration Unit",
    tier: "Operations",
    headshotUrl: "/images/sanef-logo.png",
    description:
      "Coordinate Uyo Secretariat operations at Plot 51, G Line, Ewet Housing Estate, managing logistics, partner correspondence, and safeguarding documentation.",
    accentColor: "#7B3F6C",
  },
  {
    id: "volunteers",
    roleTitle: "Volunteers",
    holderName: "Community Safety & Mediation Volunteers",
    tier: "Field",
    headshotUrl: "/images/sanef-logo.png",
    description:
      "Grassroots community mobilisers, youth peer mediators, and ward focal persons supporting field awareness campaigns, early-warning reporting, and local dispute resolution across all LGAs.",
    accentColor: "#FBC02D",
  },
];

function getDashboardBaseUrl(): string {
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      return process.env.NEXT_PUBLIC_DASHBOARD_API_URL || "http://localhost:3000";
    }
  }
  return process.env.NEXT_PUBLIC_DASHBOARD_API_URL || "https://sanef-unified-dashboard.vercel.app";
}

export default function OrganogramSection() {
  const [nodes, setNodes] = useState<OrganogramNode[]>(DEFAULT_NODES);
  const [selected, setSelected] = useState<OrganogramNode | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`${getDashboardBaseUrl()}/api/content?type=organogram&org=org-sanef`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json?.success && Array.isArray(json.data) && json.data.length > 0) {
          setNodes(json.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const byId = (id: string) => nodes.find((n) => n.id === id) || DEFAULT_NODES.find((n) => n.id === id)!;

  const board = byId("board_of_trustees");
  const director = byId("executive_director");
  const branches = [
    byId("programme_officers"),
    byId("me_officers"),
    byId("finance_officers"),
    byId("admin_officers"),
  ];
  const volunteers = byId("volunteers");

  return (
    <section id="organogram" className="border-t border-[#E7E5E4] py-14">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
            Governance & Structure
          </p>
          <h2 className="mt-2 font-serif text-[32px] font-medium text-[#1C1917]">
            Organogram of Safe Neighbourhood Foundation (SANEF)
          </h2>
        </div>
        <p className="text-[13px] text-[#57534E]">
          Click any role in the chart to view its headshot and brief description.
        </p>
      </div>

      {/* Chart Container */}
      <div className="overflow-hidden rounded-[12px] border border-[#E7E5E4] bg-white shadow-xs">
        {/* Top Green Header Bar matching official SANEF Organogram */}
        <div className="bg-[#1B4D3E] px-6 py-5 text-center text-white">
          <p className="font-serif text-[22px] font-bold tracking-wide sm:text-[26px]">
            ORGANOGRAM
          </p>
          <p className="mt-0.5 font-serif text-[13px] italic text-white/90">of</p>
          <p className="mt-0.5 text-[14px] font-bold uppercase tracking-[0.08em] text-white sm:text-[16px]">
            Safe Neighbourhood Foundation (SANEF)
          </p>
        </div>

        <div className="px-4 py-10 sm:px-8">
          <div className="mx-auto flex max-w-[920px] flex-col items-center">
            {/* Level 1: Board of Trustees */}
            <button
              type="button"
              onClick={() => setSelected(board)}
              className="group relative rounded-full bg-[#E53935] px-8 py-3.5 text-center text-[14px] font-bold uppercase tracking-wider text-white shadow-sm transition-transform hover:scale-[1.03] focus:outline-none focus:ring-2 focus:ring-[#E53935] focus:ring-offset-2"
            >
              {board.roleTitle}
            </button>

            {/* Connector: Board -> Executive Director */}
            <div className="h-7 w-[3px] bg-[#E53935]" aria-hidden="true" />

            {/* Level 2: Executive Director */}
            <button
              type="button"
              onClick={() => setSelected(director)}
              className="group relative rounded-full bg-[#3949AB] px-9 py-3.5 text-center text-[14px] font-bold uppercase tracking-wider text-white shadow-sm transition-transform hover:scale-[1.03] focus:outline-none focus:ring-2 focus:ring-[#3949AB] focus:ring-offset-2"
            >
              {director.roleTitle}
            </button>

            {/* Connector: Executive Director -> 4 Officers */}
            <div className="h-7 w-[3px] bg-[#3949AB]" aria-hidden="true" />
            <div className="hidden h-[3px] w-[76%] bg-[#3949AB] md:block" aria-hidden="true" />

            {/* Level 3 & 4: 4 Functional Branches -> Volunteers */}
            <div className="grid w-full grid-cols-1 gap-6 pt-0 sm:grid-cols-2 md:grid-cols-4 md:gap-4">
              {branches.map((branch) => (
                <div key={branch.id} className="flex flex-col items-center">
                  <div className="hidden h-6 w-[3px] bg-[#3949AB] md:block" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => setSelected(branch)}
                    className="flex min-h-[60px] w-full max-w-[210px] items-center justify-center rounded-full bg-[#7B3F6C] px-4 py-2.5 text-center text-[12px] font-bold uppercase leading-tight tracking-wider text-white shadow-sm transition-transform hover:scale-[1.03] focus:outline-none focus:ring-2 focus:ring-[#7B3F6C] focus:ring-offset-2"
                  >
                    {branch.roleTitle}
                  </button>
                  <div className="h-6 w-[3px] bg-[#7B3F6C]" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => setSelected(volunteers)}
                    className="w-full max-w-[185px] rounded-full bg-[#FBC02D] px-4 py-2.5 text-center text-[12px] font-bold uppercase tracking-wider text-[#1C1917] shadow-sm transition-transform hover:scale-[1.03] focus:outline-none focus:ring-2 focus:ring-[#FBC02D] focus:ring-offset-2"
                  >
                    {volunteers.roleTitle}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Green Footer Bar */}
        <div className="h-4 bg-[#1B4D3E]" aria-hidden="true" />
      </div>

      {/* Role Detail Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="organogram-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-[460px] overflow-hidden rounded-[12px] border border-[#E7E5E4] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E7E5E4] px-6 py-4">
              <span
                className="rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white"
                style={{
                  backgroundColor: selected.accentColor || "#1B4332",
                  color: selected.accentColor === "#FBC02D" ? "#1C1917" : "#FFFFFF",
                }}
              >
                {selected.roleTitle}
              </span>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close modal"
                className="rounded-full p-1.5 text-[#57534E] hover:bg-[#FAF8F5] hover:text-[#1C1917]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6">
              <div className="flex flex-col items-center text-center">
                <img
                  src={selected.headshotUrl || "/images/sanef-logo.png"}
                  alt={selected.holderName}
                  className="h-28 w-28 rounded-full border-2 border-[#E7E5E4] object-cover bg-[#FAF8F5]"
                />
                <h3
                  id="organogram-modal-title"
                  className="mt-4 font-serif text-[22px] font-semibold text-[#1C1917]"
                >
                  {selected.holderName}
                </h3>
                <p className="mt-1 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
                  {selected.roleTitle}
                </p>
                <p className="mt-4 text-[14px] leading-relaxed text-[#57534E]">
                  {selected.description}
                </p>
              </div>

              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-full bg-[#1B4332] px-6 py-2 text-[13px] font-semibold text-white hover:bg-[#143326]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
