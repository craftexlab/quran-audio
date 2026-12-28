"use client";
import { T, chapterById } from "@/lib/data";
import { usePlayer } from "@/lib/player";
import { SurahRow } from "@/components/ui";
export default function Favorites(){
  const p=usePlayer(); const t=T[p.lang];
  return <div className="wrap"><h1 className="page-title">{t.favorites}</h1>
    {p.favs.length? <div className="rows">{p.favs.map((f,i)=>
      <SurahRow key={i} ch={chapterById(f.surah)} reciterId={f.reciter}/>)}</div>
      : <p className="note">{t.noFavs}</p>}</div>;
}
