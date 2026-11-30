import { pageMarkdown } from "@/lib/page-markdown";

export async function GET(_request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const key = path.join("/").replace(/\.md$/, "");
  const body = pageMarkdown(key);
  if (!body) {
    return new Response("Not found\n", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  return new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
