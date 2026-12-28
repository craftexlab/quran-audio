import { NextRequest, NextResponse } from "next/server";

// Server-side proxy for the Quran.com API: avoids browser CORS issues and
// lets Vercel cache responses at the edge.
// Bracket-free by design (GitHub web upload fails on [ ] folders):
// the upstream path arrives as ?path=verses/by_chapter/36.
const ALLOWED = ["verses/", "chapter_recitations/", "recitations/", "tafsirs/", "chapters"];
export async function GET(req: NextRequest) {
  const params = new URLSearchParams(req.nextUrl.searchParams);
  const joined = (params.get("path") || "").replace(/^\/+/, "");
  params.delete("path");
  if (!ALLOWED.some((p) => joined.startsWith(p))) {
    return NextResponse.json({ error: "not allowed" }, { status: 403 });
  }
  const qs = params.toString();
  const url = `https://api.quran.com/api/v4/${joined}${qs ? "?" + qs : ""}`;
  try {
    const r = await fetch(url, { next: { revalidate: 86400 } });
    const data = await r.json();
    return NextResponse.json(data, { status: r.status });
  } catch {
    return NextResponse.json({ error: "upstream failed" }, { status: 502 });
  }
}
