import type { Metadata } from "next";
import { panelClass } from "@/components/styles";
import { publicBrand } from "@/lib/settings";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const brand = await publicBrand();
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">Studio</p>
      <h1 className="mt-2 font-display text-5xl leading-tight">{brand.companyName} keeps the week honest</h1>
      <div className={`${panelClass} prose mt-8`}>
        <p>
          {brand.studioName} built {brand.companyName} after a season of drafts that lived in five apps and a paper notebook. The missing piece was not another network login. It was a weekday that was actually empty, and a first draft that already knew who it was for.
        </p>
        <p>
          The product plans blog essays, email letters, and short social notes on Monday through Friday. A channel template carries the voice. A topic carries the audience and the angle. The planner puts those three together and parks the result on the next open day.
        </p>
        <p>
          Editors can review the whole studio. Admins can change who is allowed to delete an account or rewrite a role. Creators see their own grid. When a piece goes live, someone marks it posted here. The status change is the whole integration.
        </p>
        <p>
          Write to {brand.supportEmail} if you want a walkthrough of the seeded two-week calendar.
        </p>
      </div>
    </div>
  );
}
