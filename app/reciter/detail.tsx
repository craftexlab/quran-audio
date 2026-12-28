"use client";
import { CHAPTERS, T, reciterById } from "@/lib/data";
import { usePlayer } from "@/lib/player";
import { Avatar, I, SurahRow } from "@/components/ui";
export default function ReciterDetail({slug}:{slug:string}){
  const p=usePlayer(); const t=T[p.lang]; const rec=reciterById(slug);
  return <div className="wrap">
    <div className="reciter-hero">
      <Avatar rec={rec} size={96} ring/>
      <div><h1 className="page-title">{rec.name}</h1><p className="sub">{rec.style} · 114 {t.surahs}</p>
      <button className="btn-main" onClick={()=>p.playSurah(rec.id,1,"surah")}>{I.play}{t.play} Al-Fatihah</button></div>
    </div>
    <div className="rows">{CHAPTERS.map(c=><SurahRow key={c.id} ch={c} reciterId={rec.id}/>)}</div>
  </div>;
}
