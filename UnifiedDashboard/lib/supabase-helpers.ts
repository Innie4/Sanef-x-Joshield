export const JOSSY_ORG_UUID = "11111111-1111-1111-1111-111111111111";
export const SANEF_ORG_UUID = "22222222-2222-2222-2222-222222222222";

export function orgIdToUuid(orgId?: string): string {
  if (orgId === "org-jossyshield" || orgId === JOSSY_ORG_UUID) {
    return JOSSY_ORG_UUID;
  }
  return SANEF_ORG_UUID;
}

export function uuidToOrgId(uuid?: string): "org-sanef" | "org-jossyshield" {
  if (uuid === JOSSY_ORG_UUID || uuid === "org-jossyshield") {
    return "org-jossyshield";
  }
  return "org-sanef";
}
