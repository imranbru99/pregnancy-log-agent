import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function sumEnabled() {
  return (await getSetting("sumEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, ledgerName] = await Promise.all([
    getSetting("companyName", "Weekline"),
    getSetting("supportEmail", "hello@weekline.test"),
    getSetting("ledgerName", "Kick ledger"),
  ]);
  return { companyName, supportEmail, ledgerName };
}
