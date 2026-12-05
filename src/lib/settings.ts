import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function drafterEnabled() {
  return (await getSetting("drafterEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, studioName] = await Promise.all([
    getSetting("companyName", "Cadence"),
    getSetting("supportEmail", "desk@contentcal.test"),
    getSetting("studioName", "North Room"),
  ]);
  return { companyName, supportEmail, studioName };
}
