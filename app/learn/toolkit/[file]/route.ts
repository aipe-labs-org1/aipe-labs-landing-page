import { requireOnboardedMember } from "@/lib/auth";
import { readToolkitFile } from "@/lib/toolkit";

// Download for a toolkit item. Same gate as /learn: paid, onboarded members and the team.
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  await requireOnboardedMember("/learn/toolkit");
  const { file } = await params;
  const found = await readToolkitFile(file);
  if (!found) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(found.data), {
    headers: {
      "content-type": "application/octet-stream",
      "content-disposition": `attachment; filename="${found.item.file}"`,
      "cache-control": "private, no-store",
    },
  });
}
