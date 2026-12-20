"use client";

import React, { useState, useEffect } from "react";
import { AlertCircle } from "lucide-react";
import {
  Save20Regular,
  Dismiss20Regular,
  Video20Regular,
  MusicNote220Regular,
  Image20Regular,
  DocumentBulletList20Regular,
  Globe20Regular,
  CheckmarkCircle20Regular,
  Eye20Regular,
} from "@fluentui/react-icons";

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
  defaultOrgId?: string;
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
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (config?.item) {
      setFormData({ ...config.item });
    } else if (config) {
      const targetOrg = config.defaultOrgId || "org-sanef";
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
          organizationId: targetOrg,
          title: "",
          slug: "",
          category: targetOrg === "org-jossyshield" ? "Tactical Operations" : "Field Evidence",
          author: targetOrg === "org-jossyshield" ? "Capt. Tunde Bakare (Ret.)" : "SANEF Research Desk",
          publishedDate: new Date().toISOString().slice(0, 10),
          status: "Published",
          featured: false,
          excerpt: "",
          content: "",
          coverImage: targetOrg === "org-jossyshield" ? "/images/guard-shoulder.jpg" : "/images/ajegunle-solar-dusk.jpg",
          readTime: "4 min read",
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
          organizationId: targetOrg,
          title: targetOrg === "org-jossyshield" ? "Tactical Security Operational Asset" : "Operations Field Evidence Asset",
          fileName: targetOrg === "org-jossyshield" ? "guard_patrol_drill.jpg" : "evidence_photo_2026.jpg",
          placement: targetOrg === "org-jossyshield" ? "Home Hero Operations Banner" : "Home Hero Documentary",
          type: "Image",
          format: "jpg",
          fileSize: "2.4 MB",
          url: targetOrg === "org-jossyshield" ? "/images/guard-shoulder.jpg" : "/images/ajegunle-solar-dusk.jpg",
          accessScope: "Public",
          description: "",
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

  const handleFileUpload = async (file: File, target: "media" | "blogCover") => {
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("org", formData.organizationId || config.defaultOrgId || "org-sanef");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "File upload failed");
      }
      if (target === "blogCover") {
        handleChange("coverImage", data.url);
      } else {
        handleChange("url", data.url);
        handleChange("fileName", data.fileName);
        handleChange("fileSize", data.fileSize);
        handleChange("format", data.format);
        handleChange("type", data.type);
        if (!formData.title) {
          handleChange("title", data.fileName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "));
        }
      }
    } catch (err: any) {
      setError(err?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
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
                <label className="block text-[12px] font-medium text-[#71717A]">Target Organisation</label>
                <select
                  value={formData.organizationId || "org-sanef"}
                  onChange={(e) => handleChange("organizationId", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none bg-white font-medium"
                >
                  <option value="org-sanef">Safe Neighborhood Foundation (SANEF)</option>
                  <option value="org-jossyshield">JossyShield Security Services</option>
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Article Title</label>
                <input
                  type="text"
                  required
                  value={formData.title || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    handleChange("title", val);
                    if (config.mode === "create" && (!formData.slug || formData.slug === "")) {
                      handleChange(
                        "slug",
                        val
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, "-")
                          .replace(/(^-|-$)/g, "")
                      );
                    }
                  }}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="e.g. Six Months After Solar Lighting on Boundary Road"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">URL Slug</label>
                  <input
                    type="text"
                    required
                    value={formData.slug || ""}
                    onChange={(e) => handleChange("slug", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 font-mono text-[12px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="e.g. solar-lighting-ajegunle"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Category</label>
                  <input
                    type="text"
                    required
                    list="blog-category-presets"
                    value={formData.category || (formData.organizationId === "org-jossyshield" ? "Tactical Operations" : "Field Evidence")}
                    onChange={(e) => handleChange("category", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="Category"
                  />
                  <datalist id="blog-category-presets">
                    <option value="Field Evidence" />
                    <option value="School Safety" />
                    <option value="Youth Mediation" />
                    <option value="Governance" />
                    <option value="Tactical Operations" />
                    <option value="Corporate Security" />
                    <option value="Risk Intelligence" />
                    <option value="Guard Protocol" />
                  </datalist>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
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
                  <label className="block text-[12px] font-medium text-[#71717A]">Read Time</label>
                  <input
                    type="text"
                    value={formData.readTime || "4 min read"}
                    onChange={(e) => handleChange("readTime", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="e.g. 5 min read"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Publication Status</label>
                  <select
                    value={formData.status || "Published"}
                    onChange={(e) => handleChange("status", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] font-semibold text-[#09090B] focus:border-[#2563EB] focus:outline-none bg-white"
                  >
                    <option value="Published">🟢 Published (Live on Website)</option>
                    <option value="Draft">🟡 Draft (Hidden from Website)</option>
                    <option value="Archived">⚪ Archived (Preserved Archive)</option>
                    <option value="Review">🟣 In Review (Editorial Desk)</option>
                  </select>
                </div>
                <div className="flex items-center pt-5">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-[13px] text-[#09090B]">
                    <input
                      type="checkbox"
                      checked={Boolean(formData.featured)}
                      onChange={(e) => handleChange("featured", e.target.checked)}
                      className="rounded border-[#E4E4E7] text-[#2563EB] focus:ring-0 h-4 w-4"
                    />
                    <span>Featured on Home / Journal Top</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Cover Image URL</label>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="text"
                    value={formData.coverImage || ""}
                    onChange={(e) => handleChange("coverImage", e.target.value)}
                    className="flex-1 rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[12px] font-mono text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="/images/ajegunle-solar-dusk.jpg or https://..."
                  />
                  <label className="cursor-pointer rounded-[4px] border border-[#E4E4E7] bg-[#F4F4F5] px-2.5 py-2 text-[12px] font-medium text-[#09090B] hover:bg-[#E4E4E7] whitespace-nowrap">
                    {uploading ? "Uploading..." : "Upload File"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      disabled={uploading}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleFileUpload(f, "blogCover");
                      }}
                    />
                  </label>
                  {formData.coverImage && (
                    <div className="h-9 w-12 overflow-hidden rounded border border-[#E4E4E7] bg-neutral-100 flex-shrink-0">
                      <img src={formData.coverImage} alt="Cover preview" className="h-full w-full object-cover" />
                    </div>
                  )}
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px]">
                  <span className="text-[#71717A]">Quick presets:</span>
                  <button
                    type="button"
                    onClick={() => handleChange("coverImage", "/images/ajegunle-solar-dusk.jpg")}
                    className="rounded bg-[#F4F4F5] px-1.5 py-0.5 text-[#52525B] hover:bg-[#E4E4E7]"
                  >
                    Ajegunle Dusk
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChange("coverImage", "/images/guard-shoulder.jpg")}
                    className="rounded bg-[#F4F4F5] px-1.5 py-0.5 text-[#52525B] hover:bg-[#E4E4E7]"
                  >
                    Guard Shoulder
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChange("coverImage", "/images/lekki-community.jpg")}
                    className="rounded bg-[#F4F4F5] px-1.5 py-0.5 text-[#52525B] hover:bg-[#E4E4E7]"
                  >
                    Lekki Community
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChange("coverImage", "/images/hero-commercial-guard.jpg")}
                    className="rounded bg-[#F4F4F5] px-1.5 py-0.5 text-[#52525B] hover:bg-[#E4E4E7]"
                  >
                    Commercial Guard
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Lead Excerpt</label>
                <textarea
                  rows={2}
                  required
                  value={formData.excerpt || ""}
                  onChange={(e) => handleChange("excerpt", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="A concise 1-2 sentence lead summary of the article..."
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-[12px] font-medium text-[#71717A]">Full Article Body / Dispatches Content</label>
                  <span className="text-[11px] text-[#71717A]">
                    {(formData.content || "").split(/\s+/).filter(Boolean).length} words
                  </span>
                </div>
                <textarea
                  rows={6}
                  required
                  value={formData.content || ""}
                  onChange={(e) => handleChange("content", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 font-sans text-[13px] leading-relaxed text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="Write the full article body text here. Separate paragraphs with a blank line..."
                />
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
                <label className="block text-[12px] font-medium text-[#71717A]">Target Organisation</label>
                <select
                  value={formData.organizationId || "org-sanef"}
                  onChange={(e) => {
                    const org = e.target.value;
                    handleChange("organizationId", org);
                    if (org === "org-jossyshield" && formData.placement === "Home Hero Documentary") {
                      handleChange("placement", "Home Hero Operations Banner");
                    } else if (org === "org-sanef" && formData.placement === "Home Hero Operations Banner") {
                      handleChange("placement", "Home Hero Documentary");
                    }
                  }}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] font-medium text-[#09090B] focus:border-[#2563EB] focus:outline-none bg-white"
                >
                  <option value="org-sanef">Safe Neighborhood Foundation (SANEF)</option>
                  <option value="org-jossyshield">JossyShield Security Services</option>
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Media Asset Title</label>
                <input
                  type="text"
                  required
                  value={formData.title || ""}
                  onChange={(e) => handleChange("title", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="e.g. Operations Dusk Patrol & Field Drill"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Target Placement ("Where you want it to be")</label>
                  <select
                    value={formData.placement || "General Asset"}
                    onChange={(e) => handleChange("placement", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] font-medium text-[#09090B] focus:border-[#2563EB] focus:outline-none bg-white"
                  >
                    <optgroup label="Safe Neighborhood Foundation (SANEF) Placements">
                      <option value="Home Hero Documentary">Home Hero Documentary (Top Visual)</option>
                      <option value="Portfolio Evidence Gallery">Portfolio Evidence Gallery</option>
                      <option value="Documentary Video Reel">Documentary Video Reel (Field Video)</option>
                      <option value="Community Audio Dispatch">Community Audio Dispatch (Audio Report)</option>
                      <option value="Field Training Archive">Field Training Archive</option>
                    </optgroup>
                    <optgroup label="JossyShield Security Placements">
                      <option value="Home Hero Operations Banner">Home Hero Operations Banner (Hero Banner)</option>
                      <option value="Security Operations Grid">Security Operations Grid (Services)</option>
                      <option value="Guard Training Video Drill">Guard Training Video Drill (Video Showcase)</option>
                      <option value="Control Room Audio Dispatch">Control Room Audio Dispatch (Audio Player)</option>
                      <option value="Executive Protection Footage">Executive Protection Footage</option>
                    </optgroup>
                    <optgroup label="General Platform">
                      <option value="General Asset">General Asset (Shared Library)</option>
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Media Type</label>
                  <select
                    value={formData.type || "Image"}
                    onChange={(e) => {
                      const t = e.target.value;
                      handleChange("type", t);
                      if (t === "Video") {
                        handleChange("format", "mp4");
                        if (!formData.url || formData.url.startsWith("/images/")) {
                          handleChange("url", "/videos/drill-sample.mp4");
                        }
                      } else if (t === "Audio") {
                        handleChange("format", "mp3");
                        if (!formData.url || formData.url.startsWith("/images/")) {
                          handleChange("url", "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3");
                        }
                      } else if (t === "PDF Report") {
                        handleChange("format", "pdf");
                      } else {
                        handleChange("format", "jpg");
                      }
                    }}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] font-medium text-[#09090B] focus:border-[#2563EB] focus:outline-none bg-white"
                  >
                    <option value="Image">🖼️ Picture / Image (PNG, JPG)</option>
                    <option value="Video">🎬 Video (MP4)</option>
                    <option value="Audio">🎙️ Audio Recording / Dispatch (MP3)</option>
                    <option value="PDF Report">📄 Document (PDF Report)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Format / Extension</label>
                  <select
                    value={formData.format || "jpg"}
                    onChange={(e) => handleChange("format", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none bg-white font-mono"
                  >
                    <option value="jpg">.jpg</option>
                    <option value="png">.png</option>
                    <option value="mp4">.mp4</option>
                    <option value="mp3">.mp3</option>
                    <option value="pdf">.pdf</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">File Name</label>
                  <input
                    type="text"
                    required
                    value={formData.fileName || ""}
                    onChange={(e) => handleChange("fileName", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 font-mono text-[12px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="e.g. patrol_video_drill.mp4"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">File Size</label>
                  <input
                    type="text"
                    value={formData.fileSize || "2.4 MB"}
                    onChange={(e) => handleChange("fileSize", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="e.g. 18.5 MB"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Upload File from Device (PNG, JPG, MP4, MP3, PDF)</label>
                <div className="mt-1 flex items-center gap-2">
                  <label className="flex flex-1 cursor-pointer items-center justify-center rounded-[4px] border border-dashed border-[#2563EB]/50 bg-[#EFF6FF]/60 px-3 py-2.5 text-[12px] font-medium text-[#1D4ED8] hover:bg-[#EFF6FF]">
                    {uploading ? "Uploading to Supabase Storage..." : "Choose Picture, Video, Audio, or PDF File"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,video/mp4,video/webm,audio/mpeg,audio/mp3,audio/wav,application/pdf"
                      className="hidden"
                      disabled={uploading}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleFileUpload(f, "media");
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#71717A]">Media File URL</label>
                <input
                  type="text"
                  required
                  value={formData.url || ""}
                  onChange={(e) => handleChange("url", e.target.value)}
                  className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 font-mono text-[12px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                  placeholder="https://... or /images/..."
                />
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="text-[#71717A]">Quick Presets:</span>
                  <button
                    type="button"
                    onClick={() => {
                      handleChange("type", "Video");
                      handleChange("format", "mp4");
                      handleChange("fileName", "guard_training_drill.mp4");
                      handleChange("fileSize", "14.8 MB");
                      handleChange("url", "/videos/drill-sample.mp4");
                    }}
                    className="rounded bg-[#F4F4F5] px-2 py-0.5 text-[#2563EB] font-medium hover:bg-[#E4E4E7]"
                  >
                    🎬 Sample Video (.mp4)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleChange("type", "Audio");
                      handleChange("format", "mp3");
                      handleChange("fileName", "control_room_radio_dispatch.mp3");
                      handleChange("fileSize", "3.2 MB");
                      handleChange("url", "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3");
                    }}
                    className="rounded bg-[#F4F4F5] px-2 py-0.5 text-[#2563EB] font-medium hover:bg-[#E4E4E7]"
                  >
                    🎙️ Sample Audio (.mp3)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleChange("type", "Image");
                      handleChange("format", "jpg");
                      handleChange("fileName", "hero_guard_patrol.jpg");
                      handleChange("fileSize", "2.1 MB");
                      handleChange("url", "/images/guard-shoulder.jpg");
                    }}
                    className="rounded bg-[#F4F4F5] px-2 py-0.5 text-[#52525B] hover:bg-[#E4E4E7]"
                  >
                    🖼️ Guard Photo (.jpg)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleChange("type", "Image");
                      handleChange("format", "jpg");
                      handleChange("fileName", "ajegunle_solar_lighting.jpg");
                      handleChange("fileSize", "3.4 MB");
                      handleChange("url", "/images/ajegunle-solar-dusk.jpg");
                    }}
                    className="rounded bg-[#F4F4F5] px-2 py-0.5 text-[#52525B] hover:bg-[#E4E4E7]"
                  >
                    🖼️ Solar Photo (.jpg)
                  </button>
                </div>
              </div>

              {/* LIVE MEDIA PREVIEW */}
              <div className="rounded-[6px] border border-[#E4E4E7] bg-[#FAFAFA] p-3">
                <div className="flex items-center justify-between text-[12px] font-medium text-[#71717A] mb-2">
                  <span className="flex items-center gap-1.5">
                    <Eye20Regular className="h-4 w-4 text-[#2563EB]" /> Live Interactive Media Preview
                  </span>
                  <span className="font-mono text-[11px] uppercase bg-white px-2 py-0.5 rounded border border-[#E4E4E7]">
                    {formData.format || "media"} · {formData.type || "Asset"}
                  </span>
                </div>

                {formData.type === "Image" && formData.url && (
                  <div className="overflow-hidden rounded border border-[#E4E4E7] bg-black/5 flex items-center justify-center max-h-48">
                    <img src={formData.url} alt="Media preview" className="max-h-48 w-auto object-contain" />
                  </div>
                )}

                {formData.type === "Video" && formData.url && (
                  <div className="rounded border border-[#E4E4E7] bg-black overflow-hidden">
                    <video
                      controls
                      playsInline
                      preload="metadata"
                      src={formData.url}
                      className="w-full max-h-48 object-contain"
                    />
                  </div>
                )}

                {formData.type === "Audio" && formData.url && (
                  <div className="rounded border border-[#E4E4E7] bg-white p-3 flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-[12px] text-[#09090B] font-medium">
                      <MusicNote220Regular className="h-5 w-5 text-[#2563EB]" />
                      <span>{formData.title || formData.fileName || "Audio Dispatch Recording"}</span>
                    </div>
                    <audio controls src={formData.url} className="w-full h-8" />
                  </div>
                )}

                {formData.type === "PDF Report" && (
                  <div className="rounded border border-[#E4E4E7] bg-white p-4 flex items-center gap-3">
                    <DocumentBulletList20Regular className="h-6 w-6 text-[#DC2626]" />
                    <div>
                      <p className="text-[13px] font-medium text-[#09090B]">{formData.fileName || "report.pdf"}</p>
                      <p className="text-[11px] text-[#71717A]">{formData.fileSize} · PDF Document</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Access Scope</label>
                  <select
                    value={formData.accessScope || "Public"}
                    onChange={(e) => handleChange("accessScope", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none bg-white"
                  >
                    <option value="Public">Public (Accessible on website)</option>
                    <option value="Restricted">Restricted (Internal team only)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-[#71717A]">Description (Optional)</label>
                  <input
                    type="text"
                    value={formData.description || ""}
                    onChange={(e) => handleChange("description", e.target.value)}
                    className="mt-1 w-full rounded-[4px] border border-[#E4E4E7] px-3 py-2 text-[13px] text-[#09090B] focus:border-[#2563EB] focus:outline-none"
                    placeholder="Brief description or placement note"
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
