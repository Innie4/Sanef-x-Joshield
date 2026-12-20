import React from "react";
import Link from "next/link";
import { ArrowRight, MapPin, ShieldCheck, Scale, Users, Compass, Handshake } from "lucide-react";
import OrganogramSection from "@/components/OrganogramSection";

const FOCUS_AREAS = [
  {
    number: "01",
    title: "Community Security & Crime Prevention",
    summary:
      "Supporting initiatives that strengthen local security mechanisms, early warning and response systems, security sector–community dialogues, stakeholder engagement forums, and youth-focused crime prevention programs.",
  },
  {
    number: "02",
    title: "Peacebuilding & Conflict Resolution",
    summary:
      "Reducing tensions and preventing violent conflicts through community mediation, conflict mapping and analysis, peace education, inter-community dialogues, and alternative dispute resolution mechanisms.",
  },
  {
    number: "03",
    title: "Justice Sector Reform & Rule of Law (ACJL)",
    summary:
      "Pioneer CSO executor of the Administration of Criminal Justice Law (ACJL) in Akwa Ibom State within the CLEEN Foundation / Royal Norwegian Embassy Working Group—delivering ethical conduct training for NPF, NSCDC, Correctional Service & NFSS, VAPP Act (2020) workshops with FIDA, and University of Uyo matriculation civic orientation.",
  },
  {
    number: "04",
    title: "Extractive Sector Governance & Accountability",
    summary:
      "Promoting transparency, social accountability, host-community participation, and resource governance advocacy across the Niger Delta's resource-rich communities.",
  },
  {
    number: "05",
    title: "Environmental & Community Rights Advocacy",
    summary:
      "Advocating for environmental justice, community rights awareness, sustainable development, and multi-stakeholder engagement on environmental concerns.",
  },
];

const VALUES = [
  { name: "Integrity", detail: "Maintaining transparency, professionalism, and accountability in all engagements." },
  { name: "Community Ownership", detail: "Promoting local participation, patriotism, and inclusive decision-making." },
  { name: "Collaboration", detail: "Building strategic partnerships across communities, CSOs, and government to achieve sustainable impact." },
  { name: "Peaceful Coexistence", detail: "Encouraging dialogue, mediation, respect, and conflict prevention." },
  { name: "Professional Excellence", detail: "Delivering high-quality programs grounded in evidence, research, and best practices." },
  { name: "Respect for Human Rights", detail: "Advocating justice, dignity, inclusiveness, and equal opportunities for all." },
];

const PRIORITY_AREAS = [
  {
    title: "Support for Victims of Crime",
    detail:
      "Dedicated fund and psychosocial/legal support structure for women and children who are victims of crime along the criminal justice corridor.",
  },
  {
    title: "Legal Aid for Persons Awaiting Trial",
    detail:
      "Providing legal representation and case tracking support to ease prolonged pretrial detention and strengthen due process across Akwa Ibom State.",
  },
  {
    title: "Sensitisation Across Schools, Politics & Community Life",
    detail:
      "Expanding civic awareness across schools, political structures, and communities so citizens understand their rights under the criminal justice system.",
  },
  {
    title: "Campaign Against Substance Abuse in Schools",
    detail:
      "Preventive anti-substance-abuse campaign targeting more than 4,000 public and private secondary schools across Akwa Ibom State.",
  },
  {
    title: "Expanding ACJL Interventions Across All LGAs",
    detail:
      "Scaling practical criminal justice and mediation interventions to every Local Government Area of Akwa Ibom State.",
  },
  {
    title: "Accountable Governance & Anti-IFF Advocacy",
    detail:
      "Partnering with ANEEJ and civic actors to combat Illicit Financial Flows (IFFs), strengthen public resource recovery, and advance transparency.",
  },
];

const DONOR_VALUE = [
  {
    icon: MapPin,
    title: "Field Access in High-Risk Environments",
    detail: "Established grassroots trust and access across Akwa Ibom State and hard-to-reach Niger Delta host communities.",
  },
  {
    icon: ShieldCheck,
    title: "Credible Security-Informed Programming",
    detail: "Led by senior policing and criminal-justice experts able to bridge government–community trust gaps.",
  },
  {
    icon: Compass,
    title: "Local Intelligence & Stakeholder Mapping",
    detail: "Deep contextual understanding of local dynamics, traditional institutions, youth structures, and security actors.",
  },
  {
    icon: Scale,
    title: "Effective Delivery in Fragile Contexts",
    detail: "Proven track record executing state-wide justice sector reform (ACJL) and conflict-sensitive interventions.",
  },
];

const INSTITUTIONAL_PARTNERS = [
  "Akwa Ibom Ministry of Women Affairs",
  "CLEEN Foundation",
  "Royal Norwegian Embassy (via ACJL Working Group)",
  "International Federation of Women Lawyers (FIDA)",
  "Resource Justice Network",
  "LEAP Africa",
  "ANEEJ (Illicit Financial Flows Advocacy)",
];

export default function AboutPage() {
  return (
    <div className="bg-[#FAF8F5] py-12 lg:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="grid grid-cols-1 gap-10 border-b border-[#E7E5E4] pb-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
              Organizational Profile · Akwa Ibom State & Niger Delta
            </p>
            <h1 className="mt-2 font-serif text-[36px] font-medium leading-[1.1] tracking-[-0.02em] text-[#1C1917] sm:text-[46px]">
              Promoting community safety, accountability, and sustainable peace.
            </h1>
            <p className="mt-5 text-[16px] leading-[1.7] text-[#57534E]">
              Safe Neighbourhood Foundation (SANEF) is a Nigerian non-governmental organization
              operating at the intersection of <strong>security, governance, and development</strong>.
              Headquartered in Uyo, Akwa Ibom State, SANEF supports vulnerable and resource-rich
              communities across Akwa Ibom State and the wider Niger Delta region through
              evidence-based interventions, justice sector reform, and strategic partnerships.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-[13px] font-medium text-[#1B4332]">
              <span className="rounded-full border border-[#E7E5E4] bg-white px-3.5 py-1.5">
                Primary Coverage: Akwa Ibom State
              </span>
              <span className="rounded-full border border-[#E7E5E4] bg-white px-3.5 py-1.5">
                Regional Coverage: Niger Delta Region
              </span>
            </div>
          </div>
          <div className="lg:col-span-5">
            <figure className="overflow-hidden rounded-[10px] border border-[#E7E5E4] bg-white">
              <div className="aspect-[4/3] overflow-hidden bg-[#E7E5E4]">
                <img
                  src="/images/solar-committee.jpg"
                  alt="SANEF community safety and stakeholder engagement session"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="border-t border-[#E7E5E4] px-4 py-3 text-[12px] text-[#57534E]">
                Multi-stakeholder security & justice dialogue · Uyo Secretariat, Akwa Ibom State
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Mission & Vision */}
        <div className="grid grid-cols-1 gap-6 py-14 md:grid-cols-2">
          <div className="rounded-[10px] border border-[#E7E5E4] bg-white p-7">
            <p className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[#1B4332]">
              Our Vision
            </p>
            <p className="mt-3 font-serif text-[23px] font-medium leading-snug text-[#1C1917]">
              To build a secure, peaceful, and accountable society where communities actively
              participate in governance, justice, and sustainable development.
            </p>
          </div>
          <div className="rounded-[10px] border border-[#E7E5E4] bg-white p-7">
            <p className="font-mono text-[12px] font-semibold uppercase tracking-wider text-[#C85A32]">
              Our Mission
            </p>
            <p className="mt-3 font-serif text-[23px] font-medium leading-snug text-[#1C1917]">
              To strengthen community safety, promote transparency and accountability, and support
              conflict-sensitive development through strategic partnerships, capacity building,
              research, and evidence-based interventions.
            </p>
          </div>
        </div>

        {/* Executive Leadership */}
        <section className="border-t border-[#E7E5E4] py-14">
          <div className="rounded-[12px] border border-[#E7E5E4] bg-white p-7 lg:p-10">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-4 flex flex-col items-center text-center">
                <img
                  src="/images/sanef-logo.png"
                  alt="Safe Neighbourhood Foundation Executive Leadership"
                  className="h-32 w-32 rounded-full border-2 border-[#1B4332]/20 object-cover bg-[#FAF8F5]"
                />
                <p className="mt-4 font-serif text-[22px] font-semibold text-[#1C1917]">
                  DCP Joseph A. Udoh, PSC (Rtd), PhD
                </p>
                <p className="mt-1 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
                  Founder & Executive Director
                </p>
              </div>
              <div className="lg:col-span-8">
                <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#C85A32]">
                  Leadership
                </p>
                <h2 className="mt-1 font-serif text-[28px] font-medium text-[#1C1917]">
                  High-Level Policing, Intelligence & Justice Reform Experience
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#57534E]">
                  DCP Joseph A. Udoh is a retired Deputy Commissioner of Police with decades of
                  public service in intelligence operations, security management, criminal justice
                  administration, and governance. He is the former head of the State Criminal
                  Investigation Department (SCID), Akwa Ibom State, and serves as a pioneer
                  executioner of the Administration of Criminal Justice Law (ACJL) in Akwa Ibom State.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {[
                    "Intelligence & Security Operations",
                    "Criminal Justice Reform (ACJL)",
                    "Community Policing",
                    "Governance & Accountability",
                    "Multi-Stakeholder Engagement",
                    "Conflict Management & Resolution",
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[#FAF8F5] border border-[#E7E5E4] px-3 py-1 text-[12px] font-medium text-[#1C1917]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Clickable Organogram */}
        <OrganogramSection />

        {/* 5 Core Thematic / Strategic Focus Areas */}
        <section className="border-t border-[#E7E5E4] py-14">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
            Core Thematic Areas
          </p>
          <h2 className="mt-2 font-serif text-[32px] font-medium text-[#1C1917]">
            Strategic Focus Areas
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {FOCUS_AREAS.map((area) => (
              <div key={area.number} className="rounded-[10px] border border-[#E7E5E4] bg-white p-6">
                <span className="font-mono text-[12px] font-semibold text-[#C85A32]">
                  {area.number}
                </span>
                <h3 className="mt-2 font-serif text-[22px] font-medium text-[#1C1917]">
                  {area.title}
                </h3>
                <p className="mt-2.5 text-[14px] leading-relaxed text-[#57534E]">
                  {area.summary}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Value Proposition to Donors & Strategic Strengths */}
        <section className="border-t border-[#E7E5E4] py-14">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
            Why Partner with SANEF
          </p>
          <h2 className="mt-2 font-serif text-[32px] font-medium text-[#1C1917]">
            Value Proposition to Donors & Development Partners
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {DONOR_VALUE.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-[10px] border border-[#E7E5E4] bg-white p-6">
                  <Icon className="h-5 w-5 text-[#1B4332]" />
                  <h3 className="mt-3 font-serif text-[19px] font-medium text-[#1C1917]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#57534E]">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Priority Areas for Partnership & Funding */}
        <section className="border-t border-[#E7E5E4] py-14">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#C85A32]">
            Scaling Impact
          </p>
          <h2 className="mt-2 font-serif text-[32px] font-medium text-[#1C1917]">
            Priority Areas for Partnership & Funding
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {PRIORITY_AREAS.map((item) => (
              <div key={item.title} className="rounded-[10px] border border-[#E7E5E4] bg-white p-5">
                <h3 className="font-serif text-[18px] font-medium text-[#1C1917]">
                  {item.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#57534E]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Core Values & Institutional Partners */}
        <section id="governance" className="border-t border-[#E7E5E4] py-14">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#1B4332]">
                Values & Governance
              </p>
              <h2 className="mt-2 font-serif text-[32px] font-medium text-[#1C1917]">
                Our Core Values & Partners
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-[#57534E]">
                Guided by Accountability, Integrity, Transparency, Professionalism, Service,
                Patriotism, Inclusiveness, Respect, Excellence, and Teamwork.
              </p>

              <div className="mt-6 rounded-[10px] border border-[#E7E5E4] bg-white p-5">
                <div className="flex items-center gap-2 text-[13px] font-semibold text-[#1B4332]">
                  <Handshake className="h-4 w-4" /> Institutional Partners & Networks
                </div>
                <ul className="mt-3 space-y-1.5 text-[13px] text-[#57534E]">
                  {INSTITUTIONAL_PARTNERS.map((p) => (
                    <li key={p}>• {p}</li>
                  ))}
                </ul>
              </div>

              <Link
                href="/partnerships"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1B4332] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#143326]"
              >
                Explore Partnerships Directory
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {VALUES.map((v) => (
                <div key={v.name} className="rounded-[10px] border border-[#E7E5E4] bg-white p-5">
                  <h3 className="font-serif text-[19px] font-medium text-[#1C1917]">{v.name}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#57534E]">{v.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
