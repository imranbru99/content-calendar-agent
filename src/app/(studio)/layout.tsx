import { StudioFrame } from "@/components/studio-frame";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function StudioLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return <StudioFrame user={user}>{children}</StudioFrame>;
}
