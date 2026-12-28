import type { Metadata } from "next";
import { chapterById } from "@/lib/data";
import SurahDetail from "./detail";

function surahId(sp: { id?: string }) {
  return Math.min(114, Math.max(1, parseInt(sp.id || "") || 1));
}
export async function generateMetadata({ searchParams }: { searchParams: Promise<{ id?: string }> }): Promise<Metadata> {
  const ch = chapterById(surahId(await searchParams));
  return {
    title: `Surah ${ch.name} (${ch.arabic}) — Quran Audio`,
    description: `Listen to Surah ${ch.name}, ${ch.ayahs} Ayahs, with Bangla translation and Bangla tafsir.`,
  };
}
export default async function Page({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  return <SurahDetail id={surahId(await searchParams)} />;
}
