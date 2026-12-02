"use server";

import { redirect } from "next/navigation";
import { requireMember } from "@/lib/auth";
import { saveOnboarding } from "@/lib/onboarding";
import { validateOnboarding, type OnboardingErrors } from "@/lib/validation";

export type OnboardingState = { errors?: OnboardingErrors; values?: Record<string, string>; formError?: string };

const FIELDS = ["github_username", "background", "idea", "stage", "ai_tool", "stack", "os", "ai_plan", "notes"];

export async function submitOnboarding(_prev: OnboardingState, form: FormData): Promise<OnboardingState> {
  const member = await requireMember("/onboarding");
  const values = Object.fromEntries(FIELDS.map((k) => [k, String(form.get(k) ?? "")]));
  const result = validateOnboarding(values);
  if (!result.ok) return { errors: result.errors, values };
  try {
    await saveOnboarding(member.id, result.value);
  } catch (err) {
    console.error("onboarding failed", err);
    return { values, formError: "Something went wrong saving your answers. Try again in a minute." };
  }
  redirect("/learn/start");
}
