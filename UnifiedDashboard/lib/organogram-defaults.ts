export interface OrganogramNode {
  id: string;
  roleTitle: string;
  holderName: string;
  tier: "Governance" | "Executive" | "Operations" | "Field";
  headshotUrl: string;
  description: string;
  accentColor: string;
}

export const DEFAULT_SANEF_ORGANOGRAM: OrganogramNode[] = [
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
