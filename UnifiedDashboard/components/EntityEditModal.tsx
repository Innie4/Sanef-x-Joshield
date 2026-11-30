"use client";

import React, { useState, useEffect } from "react";
import { AlertCircle } from "lucide-react";
import { Save20Regular, Dismiss20Regular } from "@fluentui/react-icons";

export type EntityType =
  | "project"
  | "partner"
  | "event"
  | "service"
  | "vacancy"
  | "testimonial"
  | "blog"
  | "page"
  | "donation"
  | "enquiry"
  | "media"
  | "user";

export interface ModalConfig {
  type: EntityType;
  mode: "create" | "edit";
  item?: any;
}

interface EntityEditModalProps {
  isOpen: boolean;
  config: ModalConfig | null;
  onClose: () => void;
  onSave: (type: EntityType, mode: "create" | "edit", formData: any) => Promise<void> | void;
}

export default function EntityEditModal({
  isOpen,
  config,
  onClose,
  onSave,
}: EntityEditModalProps) {
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (config?.item) {
      setFormData({ ...config.item });
    } else if (config) {
      if (config.type === "project") {
        setFormData({
          title: "",
          category: "Solar Corridors",
          location: "Lagos, Nigeria",
          summary: "",
          status: "Published",
        });
      } else if (config.type === "partner") {
        setFormData({
          partnerName: "",
          partnershipType: "Technical Partner",
          partnershipPeriod: "2026 – Present",
          contributions: "",
          status: "Active",
        });
      } else if (config.type === "event") {
        setFormData({
          title: "",
          location: "Lagos, Nigeria",
          date: new Date().toISOString().slice(0, 10),
          type: "Upcoming",
          status: "Published",
        });
      } else if (config.type === "service") {
        setFormData({
          name: "",
          pillar: "Security Services",
          slaStandard: "98.4% Check-In SLA",
          activeClients: 1,
          status: "Published",
        });
      } else if (config.type === "vacancy") {
        setFormData({
          title: "",
          department: "Field Security Operations",
          location: "Lagos Command",
          type: "Full-Time",
          deadline: "2026-12-31",
          status: "Open",
        });
      } else if (config.type === "testimonial") {
        setFormData({
          clientName: "",
          organisation: "",
          category: "Security Services",
          quote: "",
          status: "Approved",
        });
      } else if (config.type === "blog") {
        setFormData({
          title: "",
          category: "Field Evidence",
          author: "SANEF Research Desk",
          publishedDate: new Date().toISOString().slice(0, 10),
          status: "Published",
          featured: false,
        });
      } else if (config.type === "page") {
        setFormData({
          title: "",
          slug: "/",
          template: "Content Page",
          status: "Published",
          updatedBy: "Admin",
        });
      } else if (config.type === "donation") {
        setFormData({
          donorName: "",
          campaign: "Community Infrastructure Fund",
          amount: "₦75,000",
          method: "Bank Transfer",
          status: "Verified",
          date: new Date().toISOString().slice(0, 10),
        });
      } else if (config.type === "enquiry") {
        setFormData({
          senderName: "",
          organisation: "",
          email: "",
          subject: "",
          channel: "Web Form",
          status: "New",
          assignedTo: "Secretariat Desk",
          message: "",
        });
      } else if (config.type === "media") {
        setFormData({
          fileName: "evidence_photo_2026.jpg",
          fileType: "JPEG Image",
          fileSize: "2.4 MB",
          dimensions: "1920x1080",
          category: "Infrastructure Verification",
          url: "/images/ajegunle-solar-dusk.jpg",
        });
      } else if (config.type === "user") {
        setFormData({
          name: "",
          email: "",
          sanefRole: "Blog Editor",
          jossyRole: "Recruitment Manager",
          status: "Active",
          permissionsSummary: "Standard editorial and triage access.",
        });
      }
    }
    setError(null);
  }, [config]);

  if (!isOpen || !config) return null;

  const handleChange = (field: string, val: any) => {
    setFormData((prev) => ({ ...prev, [field]: val }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await onSave(config.type, config.mode, formData);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to save record");
    } finally {
      setLoading(false);
    }
  };

  const titles: Record<EntityType, string> = {
    project: "SANEF Project & Evidence Record",
    partner: "SANEF Partner Profile",
    event: "Public Community Event",
    service: "JossyShield Service Offering",
    vacancy: "Career Vacancy Record",
    testimonial: "Client Endorsement / Testimonial",
    blog: "SANEF Blog Article",
    page: "CMS Page Record",
    donation: "Donation Ledger Record",
    enquiry: "Public Contact Enquiry",
    media: "Media Asset Record",
    user: "Platform User & Role Assignment",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-[560px] max-h-[90vh] flex flex-col rounded-[6px] border border-[#E4E4E7] bg-white shadow-xl animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-3.5">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase text-[#71717A]">
              {config.mode === "create" ? "Add New Entity" : "Edit Existing Record"}
            </span>
            <h3 className="text-[16px] font-semibold text-[#09090B]">{titles[config.type]}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-[4px] p-1 text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#09090B]"
          >
            <Dismiss20Regular className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          {error && (
            <div className="flex items-center gap-2 rounded-[4px] border border-[#FECACA] bg-[#FEF2F2] p-3 text-[13px] text-[#991B1B]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* PROJECT FORM */}
          {config.type === "project" && (
            <>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Project Title</label>
                <input
                  type="text"
                  required
                  value={formData.title || ""}
                  onChange={(e) => handleChange("title", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="e.g. Ketu Market Solar Lighting Pilot"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Category</label>
                  <select
                    value={formData.category || "Solar Corridors"}
                    onChange={(e) => handleChange("category", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="Solar Corridors">Solar Corridors</option>
                    <option value="Solar Infrastructure">Solar Infrastructure</option>
                    <option value="Youth Mediation">Youth Mediation</option>
                    <option value="School Safety">School Safety</option>
                    <option value="Community Watch">Community Watch</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Status</label>
                  <select
                    value={formData.status || "Published"}
                    onChange={(e) => handleChange("status", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Location</label>
                <input
                  type="text"
                  required
                  value={formData.location || ""}
                  onChange={(e) => handleChange("location", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="e.g. Ketu, Lagos"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Field Summary & Scope</label>
                <textarea
                  rows={3}
                  value={formData.summary || ""}
                  onChange={(e) => handleChange("summary", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="Summary of project goals and community footprint..."
                />
              </div>
            </>
          )}

          {/* PARTNER FORM */}
          {config.type === "partner" && (
            <>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Partner Organisation Name</label>
                <input
                  type="text"
                  required
                  value={formData.partnerName || formData.name || ""}
                  onChange={(e) => {
                    handleChange("partnerName", e.target.value);
                    handleChange("name", e.target.value);
                  }}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="e.g. Lagos State Ministry of Transportation"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Partnership Type</label>
                  <select
                    value={formData.partnershipType || "Technical Partner"}
                    onChange={(e) => handleChange("partnershipType", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="Technical Partner">Technical Partner</option>
                    <option value="Funding Partner">Funding Partner</option>
                    <option value="Municipal Agency">Municipal Agency</option>
                    <option value="Community Coalition">Community Coalition</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Status</label>
                  <select
                    value={formData.status || "Active"}
                    onChange={(e) => handleChange("status", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Partnership Period</label>
                <input
                  type="text"
                  value={formData.partnershipPeriod || ""}
                  onChange={(e) => handleChange("partnershipPeriod", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="e.g. 2024 – Present"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Institutional Contributions</label>
                <textarea
                  rows={2}
                  value={formData.contributions || ""}
                  onChange={(e) => handleChange("contributions", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="Co-funding, right-of-way approvals, technical advisory..."
                />
              </div>
            </>
          )}

          {/* EVENT FORM */}
          {config.type === "event" && (
            <>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Event Title</label>
                <input
                  type="text"
                  required
                  value={formData.title || ""}
                  onChange={(e) => handleChange("title", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="e.g. Ward 4 Community Lighting Review"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Event Date</label>
                  <input
                    type="date"
                    required
                    value={formData.date || ""}
                    onChange={(e) => handleChange("date", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Status</label>
                  <select
                    value={formData.status || "Published"}
                    onChange={(e) => handleChange("status", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="Published">Published</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Location / Venue</label>
                <input
                  type="text"
                  required
                  value={formData.location || ""}
                  onChange={(e) => handleChange("location", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="e.g. Ajeromi Town Hall, Lagos"
                />
              </div>
            </>
          )}

          {/* SERVICE FORM */}
          {config.type === "service" && (
            <>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Service Name</label>
                <input
                  type="text"
                  required
                  value={formData.name || formData.title || ""}
                  onChange={(e) => {
                    handleChange("name", e.target.value);
                    handleChange("title", e.target.value);
                  }}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="e.g. Rapid Armed Patrol & Incident Response"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Service Pillar</label>
                  <select
                    value={formData.pillar || "Security Services"}
                    onChange={(e) => handleChange("pillar", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="Security Services">Security Services</option>
                    <option value="Consultancy Services">Consultancy Services</option>
                    <option value="Training Services">Training Services</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Status</label>
                  <select
                    value={formData.status || "Published"}
                    onChange={(e) => handleChange("status", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="Published">Published</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">SLA Standard / Specification</label>
                <input
                  type="text"
                  value={formData.slaStandard || ""}
                  onChange={(e) => handleChange("slaStandard", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="e.g. <15 min response radius, GPS tracked"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Active Commercial Clients</label>
                <input
                  type="number"
                  value={formData.activeClients ?? 1}
                  onChange={(e) => handleChange("activeClients", Number(e.target.value))}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </>
          )}

          {/* VACANCY FORM */}
          {config.type === "vacancy" && (
            <>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Role Title</label>
                <input
                  type="text"
                  required
                  value={formData.title || ""}
                  onChange={(e) => handleChange("title", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="e.g. Maritime Terminal Security Officer"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Department</label>
                  <input
                    type="text"
                    value={formData.department || ""}
                    onChange={(e) => handleChange("department", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="e.g. Field Operations"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Contract Type</label>
                  <select
                    value={formData.type || "Full-Time"}
                    onChange={(e) => handleChange("type", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="Full-Time">Full-Time</option>
                    <option value="Shift Roster">Shift Roster</option>
                    <option value="Contract">Contract</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Location</label>
                  <input
                    type="text"
                    required
                    value={formData.location || ""}
                    onChange={(e) => handleChange("location", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="e.g. Onne Port, Port Harcourt"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Application Deadline</label>
                  <input
                    type="text"
                    value={formData.deadline || ""}
                    onChange={(e) => handleChange("deadline", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="e.g. 2026-12-31"
                  />
                </div>
              </div>
            </>
          )}

          {/* TESTIMONIAL FORM */}
          {config.type === "testimonial" && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Client Name</label>
                  <input
                    type="text"
                    required
                    value={formData.clientName || ""}
                    onChange={(e) => handleChange("clientName", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="e.g. Bankole Coker"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Client Organisation / Title</label>
                  <input
                    type="text"
                    required
                    value={formData.organisation || ""}
                    onChange={(e) => handleChange("organisation", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="e.g. Meridian Towers, VI"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Service Category</label>
                <select
                  value={formData.category || "Security Services"}
                  onChange={(e) => handleChange("category", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                >
                  <option value="Security Services">Security Services</option>
                  <option value="Consultancy">Consultancy</option>
                  <option value="Training">Training</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Testimonial Quote</label>
                <textarea
                  rows={3}
                  required
                  value={formData.quote || ""}
                  onChange={(e) => handleChange("quote", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="Direct feedback from the client..."
                />
              </div>
            </>
          )}

          {/* BLOG FORM */}
          {config.type === "blog" && (
            <>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Article Title</label>
                <input
                  type="text"
                  required
                  value={formData.title || ""}
                  onChange={(e) => handleChange("title", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="e.g. Six Months After Solar Lighting on Boundary Road"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Category</label>
                  <select
                    value={formData.category || "Field Evidence"}
                    onChange={(e) => handleChange("category", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="Field Evidence">Field Evidence</option>
                    <option value="School Safety">School Safety</option>
                    <option value="Youth Mediation">Youth Mediation</option>
                    <option value="Governance">Governance</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Author</label>
                  <input
                    type="text"
                    required
                    value={formData.author || ""}
                    onChange={(e) => handleChange("author", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="e.g. Jane Okonkwo"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Publication Date</label>
                  <input
                    type="date"
                    required
                    value={formData.publishedDate || ""}
                    onChange={(e) => handleChange("publishedDate", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Status</label>
                  <select
                    value={formData.status || "Published"}
                    onChange={(e) => handleChange("status", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="Published">Published</option>
                    <option value="Review">In Review</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {/* CMS PAGE FORM */}
          {config.type === "page" && (
            <>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Page Title</label>
                <input
                  type="text"
                  required
                  value={formData.title || ""}
                  onChange={(e) => handleChange("title", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="e.g. Portfolio & Evidence Archive"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Route / URL Slug</label>
                  <input
                    type="text"
                    disabled={config.mode === "edit"}
                    required
                    value={formData.slug || ""}
                    onChange={(e) => handleChange("slug", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 font-mono text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="/portfolio"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Layout Template</label>
                  <input
                    type="text"
                    required
                    value={formData.template || ""}
                    onChange={(e) => handleChange("template", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="e.g. Evidence Grid"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Status</label>
                  <select
                    value={formData.status || "Published"}
                    onChange={(e) => handleChange("status", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="Published">Published</option>
                    <option value="In Review">In Review</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Last Updated By</label>
                  <input
                    type="text"
                    value={formData.updatedBy || "Admin"}
                    onChange={(e) => handleChange("updatedBy", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {/* DONATION FORM */}
          {config.type === "donation" && (
            <>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Donor / Institution Name</label>
                <input
                  type="text"
                  required
                  value={formData.donorName || ""}
                  onChange={(e) => handleChange("donorName", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="e.g. Aliko Dangote Foundation"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Target Campaign</label>
                  <input
                    type="text"
                    required
                    value={formData.campaign || ""}
                    onChange={(e) => handleChange("campaign", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="e.g. Boundary Road Solar Corridor Phase II"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Amount</label>
                  <input
                    type="text"
                    required
                    value={formData.amount || ""}
                    onChange={(e) => handleChange("amount", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 font-mono text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="e.g. ₦1,250,000"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Payment Method</label>
                  <select
                    value={formData.method || "Bank Transfer"}
                    onChange={(e) => handleChange("method", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Card Gateway">Card Gateway</option>
                    <option value="Institutional Grant">Institutional Grant</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Audit Status</label>
                  <select
                    value={formData.status || "Verified"}
                    onChange={(e) => handleChange("status", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="Verified">Verified</option>
                    <option value="Pending Reconciliation">Pending Reconciliation</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {/* ENQUIRY FORM */}
          {config.type === "enquiry" && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Sender Name</label>
                  <input
                    type="text"
                    required
                    value={formData.senderName || ""}
                    onChange={(e) => handleChange("senderName", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="e.g. Tunde Fashina"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Organisation</label>
                  <input
                    type="text"
                    value={formData.organisation || ""}
                    onChange={(e) => handleChange("organisation", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="e.g. Atlantic Cold Chain Ltd"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email || ""}
                    onChange={(e) => handleChange("email", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="sender@domain.ng"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Subject / Topic</label>
                  <input
                    type="text"
                    required
                    value={formData.subject || ""}
                    onChange={(e) => handleChange("subject", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="Enquiry Subject"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Status</label>
                  <select
                    value={formData.status || "New"}
                    onChange={(e) => handleChange("status", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  >
                    <option value="New">New</option>
                    <option value="Responded">Responded</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Assigned Desk</label>
                  <input
                    type="text"
                    value={formData.assignedTo || ""}
                    onChange={(e) => handleChange("assignedTo", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="e.g. Ngozi Okafor"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Message Body</label>
                <textarea
                  rows={3}
                  required
                  value={formData.message || ""}
                  onChange={(e) => handleChange("message", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="Enquiry details..."
                />
              </div>
            </>
          )}

          {/* MEDIA FORM */}
          {config.type === "media" && (
            <>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">File Name</label>
                <input
                  type="text"
                  required
                  value={formData.fileName || ""}
                  onChange={(e) => handleChange("fileName", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="e.g. perimeter_audit_report.pdf"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Category</label>
                  <input
                    type="text"
                    value={formData.category || ""}
                    onChange={(e) => handleChange("category", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">File Size / Type</label>
                  <input
                    type="text"
                    value={formData.fileSize || ""}
                    onChange={(e) => handleChange("fileSize", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {/* USER FORM */}
          {config.type === "user" && (
            <>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name || ""}
                  onChange={(e) => handleChange("name", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="e.g. Chidinma Nwosu"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Corporate Email</label>
                <input
                  type="email"
                  required
                  value={formData.email || ""}
                  onChange={(e) => handleChange("email", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="user@platform.ng"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">SANEF Role</label>
                  <input
                    type="text"
                    value={formData.sanefRole || ""}
                    onChange={(e) => handleChange("sanefRole", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="e.g. Partnerships Manager"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">JossyShield Role</label>
                  <input
                    type="text"
                    value={formData.jossyRole || ""}
                    onChange={(e) => handleChange("jossyRole", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="e.g. Service Manager"
                  />
                </div>
              </div>
            </>
          )}

          {/* Footer Controls */}
          <div className="flex items-center justify-end gap-2 border-t border-[#E4E4E7] pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-[4px] border border-[#E4E4E7] bg-white px-4 py-2 text-[13px] font-medium text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#09090B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#09090B] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#27272A] disabled:opacity-50"
            >
              <Save20Regular className="h-4 w-4" />
              {loading ? "Saving..." : config.mode === "create" ? "Create Record" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
