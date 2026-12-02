import "server-only";
import { COHORT } from "./cohort";
import { db } from "./db";
import type { OnboardingInput } from "./validation";

export async function hasOnboarded(userId: string): Promise<boolean> {
  const rows = await db()`select 1 from cohort.onboarding where user_id = ${userId} and cohort = ${COHORT.id}`;
  return rows.length > 0;
}

export async function getOnboarding(userId: string): Promise<(OnboardingInput & { completed_at: Date }) | null> {
  const rows = await db()`select * from cohort.onboarding where user_id = ${userId} and cohort = ${COHORT.id}`;
  return (rows[0] as unknown as (OnboardingInput & { completed_at: Date }) | undefined) ?? null;
}

/** What the member wrote on the application, to prefill the onboarding form. */
export async function applicationIdea(email: string): Promise<string> {
  const rows = await db()`select building from cohort.applications where email = ${email} and cohort = ${COHORT.id}`;
  return (rows[0]?.building as string | undefined) ?? "";
}

export async function saveOnboarding(userId: string, v: OnboardingInput): Promise<void> {
  await db()`
    insert into cohort.onboarding (user_id, cohort, github_username, background, idea, stage, ai_tool, stack, os, ai_plan, notes)
    values (${userId}, ${COHORT.id}, ${v.github_username}, ${v.background}, ${v.idea}, ${v.stage}, ${v.ai_tool},
            ${v.stack}, ${v.os}, ${v.ai_plan}, ${v.notes ?? null})
    on conflict (user_id) do update set
      github_username = excluded.github_username, background = excluded.background, idea = excluded.idea,
      stage = excluded.stage, ai_tool = excluded.ai_tool, stack = excluded.stack, os = excluded.os,
      ai_plan = excluded.ai_plan, notes = excluded.notes`;
}

export async function allOnboarding() {
  return db()`
    select u.name, u.email, o.* from cohort.onboarding o join cohort.users u on u.id = o.user_id
    where o.cohort = ${COHORT.id} order by o.completed_at`;
}
