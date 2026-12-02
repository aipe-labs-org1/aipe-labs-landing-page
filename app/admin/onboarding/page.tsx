import Link from "next/link";
import { allOnboarding } from "@/lib/onboarding";

export const dynamic = "force-dynamic";

// What members told us in the onboarding form, for tailoring help and inviting them to the cohort repo.
export default async function OnboardingAdminPage() {
  const rows = await allOnboarding();
  return (
    <main className="page">
      <Link href="/admin/applications" className="small">← Applications</Link>
      <h1 style={{ marginTop: 8 }}>Onboarding answers</h1>
      <p className="muted" style={{ marginBottom: 20 }}>{rows.length} members have completed the form.</p>
      {rows.length === 0 ? <p className="muted">No answers yet.</p> : (
        <div className="table-scroll">
          <table className="data">
            <thead><tr><th>Member</th><th>GitHub</th><th>Background</th><th>Tool</th><th>Stack</th><th>OS</th><th>AI plan</th><th>Stage</th><th>Shipping</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.email as string}>
                  <td><strong>{r.name as string}</strong><div className="small dim">{r.email as string}</div></td>
                  <td><a href={`https://github.com/${r.github_username}`} target="_blank" rel="noopener">{r.github_username as string}</a></td>
                  <td>{r.background as string}</td><td>{r.ai_tool as string}</td><td>{r.stack as string}</td>
                  <td>{r.os as string}</td><td>{r.ai_plan as string}</td><td>{r.stage as string}</td>
                  <td style={{ maxWidth: 280 }}>{r.idea as string}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
