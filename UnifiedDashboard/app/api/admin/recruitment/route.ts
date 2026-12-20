import { NextResponse } from "next/server";
import { db } from "@/lib/data-store";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orgId = searchParams.get("organizationId") || "org-jossyshield";

  if (isSupabaseConfigured()) {
    try {
      const supabase = getSupabaseAdmin();
      if (supabase) {
        const orgUuid =
          orgId === "org-sanef"
            ? "22222222-2222-2222-2222-222222222222"
            : "11111111-1111-1111-1111-111111111111";

        const { data, error } = await supabase
          .from("job_applications")
          .select("*")
          .eq("organization_id", orgUuid)
          .order("created_at", { ascending: false });

        if (!error && Array.isArray(data)) {
          const stageMap: Record<string, string> = {
            new: "New Application",
            new_application: "New Application",
            under_review: "Under Review",
            shortlisted: "Shortlisted",
            interview_scheduled: "Interview Scheduled",
            interview_completed: "Interview Completed",
            approved: "Approved / Qualified",
            approved_qualified: "Approved / Qualified",
            talent_pool: "Talent Pool",
            on_hold: "On Hold",
            rejected: "Rejected",
            withdrawn: "Withdrawn",
          };
          const mapped = data.map((row: any) => {
            let meta: any = {};
            let plainNote = "";
            if (row.notes) {
              try {
                const parsed = JSON.parse(row.notes);
                if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
                  meta = parsed;
                } else {
                  plainNote = String(row.notes);
                }
              } catch {
                plainNote = String(row.notes);
              }
            }
            const rawStage = String(row.pipeline_status || "New Application");
            const stage = stageMap[rawStage.toLowerCase().replace(/[\s\/]+/g, "_")] || rawStage;
            return {
              id: row.id,
              organizationId: orgId,
              referenceCode: meta.referenceCode || `JS-APP-${row.id.substring(0, 8).toUpperCase()}`,
              applicantName: row.applicant_name,
              email: row.email,
              phone: row.phone,
              role: meta.role || "Security Officer / Field Operative",
              sourceType: meta.sourceType || "General Talent Pool",
              location: meta.location || "Lagos Command",
              experienceYears: row.experience_years,
              qualifications: meta.qualifications || "Verified NSCDC / Field Security",
              availability: meta.availability || "Immediate",
              cvFileName: meta.cvFileName || `${row.applicant_name.replace(/\s+/g, "_")}_CV.pdf`,
              cvFileSize: meta.cvFileSize || "1.2 MB",
              cvSummary: meta.cvSummary || plainNote || "Standard verified recruitment application.",
              stage,
              assignedReviewer: meta.assignedReviewer || "Duty Commander",
              appliedDate: meta.appliedDate || new Date(row.created_at).toISOString().slice(0, 10),
              skills: Array.isArray(meta.skills) ? meta.skills : ["VHF Radio Dispatch", "Access Control", "First Aid"],
              interviews: Array.isArray(meta.interviews) ? meta.interviews : [],
              restrictedNotes: Array.isArray(meta.restrictedNotes)
                ? meta.restrictedNotes
                : plainNote
                ? [
                    {
                      id: "n1",
                      author: "Vetting Unit",
                      timestamp: new Date(row.created_at).toISOString().slice(0, 16).replace("T", " "),
                      text: plainNote,
                    },
                  ]
                : [],
              inTalentPool: Boolean(meta.inTalentPool) || stage === "Talent Pool",
            };
          });

          return NextResponse.json({
            success: true,
            applications: mapped,
            talentPool: mapped.filter((a: any) => a.inTalentPool),
          }, { headers: corsHeaders });
        }
      }
    } catch (e) {
      console.error("Error fetching recruitment from Supabase:", e);
    }
  }

  return NextResponse.json({
    success: true,
    applications: db.getJobApplications(orgId),
    talentPool: db.getTalentPool(orgId),
  }, { headers: corsHeaders });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (isSupabaseConfigured()) {
      try {
        const supabase = getSupabaseAdmin();
        if (supabase) {
          await supabase.from("job_applications").insert({
            organization_id: "11111111-1111-1111-1111-111111111111",
            applicant_name: body.applicantName || body.fullName || body.name || "Candidate",
            email: body.email || "applicant@local.domain",
            phone: body.phone || "N/A",
            experience_years: parseInt(body.experienceYears || body.experience) || 1,
            pipeline_status: "new",
            notes: `Role: ${body.role || "General Pool"}. Qualifications: ${body.qualifications || "Standard"}`,
          });
        }
      } catch (e) {
        console.error("Error creating candidate in Supabase:", e);
      }
    }

    const created = db.createJobApplication(body);
    return NextResponse.json({ success: true, application: created }, { headers: corsHeaders });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500, headers: corsHeaders });
  }
}

export async function PATCH(req: Request) {
  try {
    const { id, stage, note, noteEntry, interviewEntry, talentPoolAvailability } = await req.json();

    if (isSupabaseConfigured()) {
      try {
        const supabase = getSupabaseAdmin();
        if (supabase && !talentPoolAvailability) {
          const { data: existing } = await supabase
            .from("job_applications")
            .select("*")
            .eq("id", id)
            .single();

          if (existing) {
            let meta: any = {};
            if (existing.notes) {
              try {
                const parsed = JSON.parse(existing.notes);
                if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) meta = parsed;
              } catch {
                meta = { cvSummary: String(existing.notes) };
              }
            }

            if (noteEntry) {
              meta.restrictedNotes = [noteEntry, ...(Array.isArray(meta.restrictedNotes) ? meta.restrictedNotes : [])];
            } else if (note) {
              meta.restrictedNotes = [
                {
                  id: `rn-${Date.now()}`,
                  author: "Operations Desk",
                  timestamp: new Date().toISOString().slice(0, 16).replace("T", " "),
                  text: note,
                },
                ...(Array.isArray(meta.restrictedNotes) ? meta.restrictedNotes : []),
              ];
            }
            if (interviewEntry) {
              meta.interviews = [interviewEntry, ...(Array.isArray(meta.interviews) ? meta.interviews : [])];
            }
            if (stage === "Talent Pool") {
              meta.inTalentPool = true;
            }

            const patch: Record<string, any> = {
              notes: JSON.stringify(meta),
              updated_at: new Date().toISOString(),
            };
            if (stage) patch.pipeline_status = stage;

            await supabase.from("job_applications").update(patch).eq("id", id);
          }
        }
      } catch (e) {
        console.error("Error updating recruitment in Supabase:", e);
      }
    }

    if (talentPoolAvailability) {
      const updated = db.updateTalentPoolAvailability(id, talentPoolAvailability);
      return NextResponse.json({ success: true, profile: updated }, { headers: corsHeaders });
    }
    const updated = db.updateApplicationStatus(id, stage, note);
    return NextResponse.json({ success: true, application: updated }, { headers: corsHeaders });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500, headers: corsHeaders });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const isPool = searchParams.get("type") === "talent_pool";
    if (!id) {
      return NextResponse.json({ success: false, error: "Missing id" }, { status: 400, headers: corsHeaders });
    }

    if (isSupabaseConfigured()) {
      try {
        const supabase = getSupabaseAdmin();
        if (supabase) {
          if (isPool) {
            await supabase.from("talent_pool_profiles").delete().eq("id", id);
          } else {
            await supabase.from("job_applications").delete().eq("id", id);
          }
        }
      } catch (e) {
        console.error("Error deleting candidate from Supabase:", e);
      }
    }

    const deleted = isPool ? db.deleteTalentPoolProfile(id) : db.deleteJobApplication(id);
    return NextResponse.json({ success: true, deleted }, { headers: corsHeaders });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500, headers: corsHeaders });
  }
}
