import React from "react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-[#E7E5E4] bg-white text-[#1C1917]">
      <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Mission Blurb */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <img
                src="/images/sanef-logo.png"
                alt="Safe Neighbourhood Foundation (SANEF) logo"
                className="h-9 w-9 rounded-full object-cover"
              />
              <span className="font-serif text-[20px] font-semibold text-[#1C1917]">
                Safe Neighbourhood Foundation (SANEF)
              </span>
            </div>
            <p className="mt-4 max-w-[400px] text-[14px] leading-relaxed text-[#57534E]">
              A Nigerian non-governmental organization advancing community safety, peaceful
              coexistence, accountable governance, and justice sector reform across Akwa Ibom State
              and the Niger Delta region.
            </p>
            <div className="mt-5 flex flex-wrap gap-3 text-[13px] font-medium text-[#1B4332]">
              <a
                href="https://wa.me/2348023315687"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4 hover:text-[#C85A32]"
              >
                WhatsApp Secretariat
              </a>
              <span className="text-[#D6D3D1]">·</span>
              <a
                href="https://www.facebook.com/p/Safe-Neighbourhood-Foundation-61576257290870"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4 hover:text-[#C85A32]"
              >
                Facebook
              </a>
              <span className="text-[#D6D3D1]">·</span>
              <a
                href="https://www.linkedin.com/in/safe-neighbourhood-foundation-03b7b3317"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4 hover:text-[#C85A32]"
              >
                LinkedIn
              </a>
              <span className="text-[#D6D3D1]">·</span>
              <a
                href="mailto:info@sanefo.org"
                className="underline underline-offset-4 hover:text-[#C85A32]"
              >
                info@sanefo.org
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <h3 className="font-sans text-[12px] font-semibold text-[#57534E]">
              Foundation
            </h3>
            <ul className="mt-4 space-y-2.5 text-[14px] text-[#1C1917]">
              <li><Link href="/about" className="hover:text-[#1B4332]">About Us & Governance</Link></li>
              <li><Link href="/portfolio" className="hover:text-[#1B4332]">Portfolio & Evidence Archive</Link></li>
              <li><Link href="/partnerships" className="hover:text-[#1B4332]">Partnerships Directory</Link></li>
              <li><Link href="/blog" className="hover:text-[#1B4332]">Field Notes & Blog</Link></li>
            </ul>
          </div>

          {/* Engagement */}
          <div className="md:col-span-4">
            <h3 className="font-sans text-[12px] font-semibold text-[#57534E]">
              Get Involved & Secretariat
            </h3>
            <ul className="mt-4 space-y-2.5 text-[14px] text-[#1C1917]">
              <li><Link href="/donate" className="font-semibold text-[#C85A32] hover:underline">Support a Campaign (Donate)</Link></li>
              <li><Link href="/events" className="hover:text-[#1B4332]">Upcoming Townhalls & Events</Link></li>
              <li><Link href="/careers" className="hover:text-[#1B4332]">Open Roles & Field Fellowships</Link></li>
              <li><Link href="/contact" className="hover:text-[#1B4332]">Contact & Ward Enquiries</Link></li>
            </ul>
            <p className="mt-4 text-[13px] text-[#57534E]">
              Plot 51, G line, Ewet Housing Estate, Uyo, Akwa Ibom State, Nigeria ·{" "}
              <span className="whitespace-nowrap font-mono">08023315687</span>
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#E7E5E4] pt-6 text-[13px] text-[#57534E] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Safe Neighbourhood Foundation (SANEF). All rights reserved.</p>
          <div className="flex flex-wrap gap-5">
            <Link href="/about#governance" className="hover:text-[#1C1917]">Safeguarding Policy</Link>
            <Link href="/about#governance" className="hover:text-[#1C1917]">Privacy & Data Notice</Link>
            <Link href="/portfolio" className="hover:text-[#1C1917]">Public Audit Archive</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
