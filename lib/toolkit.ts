import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";

const DIR = path.join(process.cwd(), "toolkit");

const itemSchema = z.object({
  file: z.string().regex(/^[\w.-]+$/, "file must be a plain file name inside toolkit/files"),
  title: z.string(),
  kind: z.enum(["skill", "prompt", "agent", "template"]),
  description: z.string(),
});
export type ToolkitItem = z.infer<typeof itemSchema>;

export async function getToolkit(): Promise<ToolkitItem[]> {
  const raw = JSON.parse(await readFile(path.join(DIR, "manifest.json"), "utf8"));
  return z.object({ items: z.array(itemSchema) }).parse(raw).items;
}

/** Only files listed in the manifest are served, so a crafted name can't reach anything else. */
export async function readToolkitFile(name: string): Promise<{ item: ToolkitItem; data: Buffer } | null> {
  const item = (await getToolkit()).find((i) => i.file === name);
  if (!item) return null;
  return { item, data: await readFile(path.join(DIR, "files", item.file)) };
}
