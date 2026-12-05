import { SiteFooter, SiteHeader } from "@/components/site-header";
import { publicBrand } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  let company = "Cadence";
  let email = "desk@contentcal.test";
  try {
    const brand = await publicBrand();
    company = brand.companyName;
    email = brand.supportEmail;
  } catch {
    company = "Cadence";
  }
  return (
    <>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter company={company} email={email} />
    </>
  );
}
