// Test data for the local database. Safe to re-run: it removes and recreates every @seed.test row.
// Refuses to run against anything that doesn't look local.
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) { console.error("DATABASE_URL is not set"); process.exit(1); }
if (!/@(127\.0\.0\.1|localhost)[:/]/.test(url)) {
  console.error("Refusing to seed a non-local database.");
  process.exit(1);
}
const sql = postgres(url, { prepare: false, max: 1, onnotice: () => {} });
const COHORT = "cohort-1";

try {
  await sql.begin(async (tx) => {
    await tx.unsafe("set local search_path to cohort, public");
    await tx`delete from applications where email like '%@seed.test'`;
    await tx`delete from users where email like '%@seed.test'`;

    const apps = [
      // name, email, status, extra
      ["Asha Rao", "asha@seed.test", "submitted", "A WhatsApp FAQ bot for my clinic, live for 10 patients"],
      ["Waitlist Wendy", "wendy@seed.test", "waitlist", "An invoice reminder tool for freelancers"],
      ["Ravi Rejected", "ravi@seed.test", "rejected", "Something with AI, not sure yet"],
      ["Old Olga", "olga@seed.test", "expired", "A habit tracker that texts you"],
    ];
    for (const [name, email, status, building] of apps) {
      await tx`insert into applications (cohort, name, email, phone, building, status)
               values (${COHORT}, ${name}, ${email}, '+919876543210', ${building}, ${status})`;
    }
    // Accepted, hasn't paid yet: open /pay/test-pay-token to try Razorpay Checkout.
    await tx`insert into applications (cohort, name, email, phone, building, status, decided_at, decided_by, pay_token, pay_deadline)
             values (${COHORT}, 'Ben Accepted', 'ben@seed.test', '+919876543211', 'A GST reconciliation agent for small shops', 'accepted',
                     now(), 'admin@seed.test', 'test-pay-token', now() + interval '72 hours')`;

    // Paid members. Meera finished onboarding and has progress; Dev has paid but hasn't onboarded yet.
    const members = [
      ["Meera Paid", "meera@seed.test", "+919876543212", true, "A support triage agent for small SaaS teams"],
      ["Dev Newcomer", "dev@seed.test", "+919876543213", false, "A price-drop alert app"],
    ];
    for (const [name, email, phone, onboarded, building] of members) {
      const [u] = await tx`insert into users (name, email, phone) values (${name}, ${email}, ${phone}) returning id`;
      await tx`insert into enrollments (user_id, cohort, status, payment_id) values (${u.id}, ${COHORT}, 'paid', ${"pay_seed_" + email.split("@")[0]})`;
      await tx`insert into applications (cohort, name, email, phone, building, status, decided_at, decided_by,
                                         razorpay_order_id, razorpay_payment_id, paid_at)
               values (${COHORT}, ${name}, ${email}, ${phone}, ${building}, 'paid', now(), 'admin@seed.test',
                       ${"order_seed_" + email.split("@")[0]}, ${"pay_seed_" + email.split("@")[0]}, now())`;
      if (onboarded) {
        await tx`insert into onboarding (user_id, cohort, github_username, background, idea, stage, ai_tool, stack, os, ai_plan)
                 values (${u.id}, ${COHORT}, 'meera-paid', 'some-code', ${building}, 'prototype', 'both', 'vercel-supabase', 'mac', 'claude')`;
        await tx`insert into lesson_progress (user_id, lesson_slug) values
                 (${u.id}, 'claude-code/1-welcome'), (${u.id}, 'claude-code/1-setup-and-claude-md')`;
      }
    }
  });
  const [{ n }] = await sql`select count(*)::int as n from cohort.applications where email like '%@seed.test'`;
  console.log(`  ✓ seeded ${n} applications and 2 paid members

  Log in at http://localhost:3000/login (the link is printed in the server log: npm run local -- logs):
    admin@seed.test   team: /admin, previews the LMS
    meera@seed.test   paid, onboarded, some progress: goes straight to /learn
    dev@seed.test     paid, not onboarded: /learn sends them to /onboarding
  Pay flow: open /pay/test-pay-token (needs Razorpay test keys in .env.local)`);
} finally {
  await sql.end({ timeout: 1 });
}
