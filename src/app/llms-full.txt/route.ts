import { llmsFullText } from "@/lib/page-markdown";

export function GET() {
  return new Response(llmsFullText(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
