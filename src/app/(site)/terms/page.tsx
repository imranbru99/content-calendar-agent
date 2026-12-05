import type { Metadata } from "next";
import { publicBrand } from "@/lib/settings";

export const metadata: Metadata = { title: "Terms" };

export default async function TermsPage() {
  const brand = await publicBrand();
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="font-display text-5xl">Terms</h1>
      <div className="prose mt-6 max-w-3xl text-base leading-relaxed">
        <p>{brand.companyName} is a planning tool. You are responsible for what you publish on your own channels. The app will not post, schedule, or delete anything on a third-party network.</p>
        <p>Draft text is produced by filling a channel template with the topic, audience, and channel you selected. Review it before you use it. The drafter can be turned off with the drafterEnabled setting.</p>
        <p>Published prices are informational. This deployment does not process payments. Editors cannot delete users or rewrite role permissions. Admins can.</p>
        <p>The service is provided as a local studio demo unless {brand.companyName} agrees otherwise in writing. Contact {brand.supportEmail}.</p>
      </div>
    </div>
  );
}
