import type { Metadata } from "next";
import { publicBrand } from "@/lib/settings";

export const metadata: Metadata = { title: "Privacy" };

export default async function PrivacyPage() {
  const brand = await publicBrand();
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="font-display text-5xl">Privacy</h1>
      <div className="prose mt-6 max-w-3xl text-base leading-relaxed">
        <p>{brand.companyName} stores account data in a SQLite file on the server that runs this app. Passwords are hashed with bcrypt. The session is an httpOnly JWT cookie named cadence_session. It lasts seven days.</p>
        <p>A post record holds the title, body, audience, channel, topic, weekday, and status. Marking a post posted does not transmit that body to a social network, an email provider, or any other third party.</p>
        <p>Contact messages stay in the database for editors who can read them. Notifications stay in the app. This demo does not send email.</p>
        <p>Questions go to {brand.supportEmail}.</p>
      </div>
    </div>
  );
}
