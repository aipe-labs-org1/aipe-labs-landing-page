import { redirect } from "next/navigation";
import { Topbar } from "@/components/Topbar";
import { requireMember } from "@/lib/auth";
import { isAdmin } from "@/lib/env";
import { applicationIdea, getOnboarding } from "@/lib/onboarding";
import { OnboardingForm } from "./OnboardingForm";

export const metadata = { title: "Get set up", robots: { index: false } };
export const dynamic = "force-dynamic";

// Shown once, right after payment. /learn sends members here until they've filled it in.
export default async function OnboardingPage() {
  const member = await requireMember("/onboarding");
  const saved = await getOnboarding(member.id);
  if (saved && !isAdmin(member.email)) redirect("/learn");
  const idea = saved?.idea ?? (await applicationIdea(member.email));

  return (
    <>
      <Topbar email={member.email} admin={isAdmin(member.email)} />
      <main className="narrow stack">
        <div className="label">AIPE Labs · Step 1 of 2</div>
        <h1>Welcome, {member.name.split(" ")[0]}. Let&apos;s get you set up.</h1>
        <p className="muted">Two minutes. We use your answers to tailor help and set up your accounts before Day 1.</p>
        <OnboardingForm defaults={{ idea, ...(saved as unknown as Record<string, string> | null ?? {}) }} />
      </main>
    </>
  );
}
