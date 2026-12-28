import type { Metadata } from "next";
import { reciterById } from "@/lib/data";
import ReciterDetail from "./detail";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ slug?: string }> }): Promise<Metadata> {
  const r = reciterById((await searchParams).slug || "");
  return {
    title: `${r.name} — Quran Audio`,
    description: `Listen to the Quran recited by ${r.name} (${r.style}), all 114 Surahs.`,
  };
}
export default async function Page({ searchParams }: { searchParams: Promise<{ slug?: string }> }) {
  const { slug } = await searchParams;
  return <ReciterDetail slug={slug || ""} />;
}
