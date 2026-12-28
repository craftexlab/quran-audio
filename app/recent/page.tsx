"use client";
import { T, chapterById } from "@/lib/data";
import { usePlayer } from "@/lib/player";
import { SurahRow } from "@/components/ui";
export default function Recent(){
  const p=usePlayer(); const t=T[p.lang];
  return <div className="wrap"><h1 className="page-title">{t.recent}</h1>
    {p.recent.length? <div className="rows">{p.recent.map((f,i)=>
      <SurahRow key={i} ch={chapterById(f.surah)} reciterId={f.reciter}/>)}</div>
      : <p className="note">{t.noRecent}</p>}</div>;
}
