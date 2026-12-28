"use client";
import { useMemo, useState } from "react";
import { CHAPTERS, T, norm } from "@/lib/data";
import { usePlayer } from "@/lib/player";
import { I, SurahRow } from "@/components/ui";
export default function Surahs(){
  const p=usePlayer(); const t=T[p.lang]; const [q,setQ]=useState("");
  const list=useMemo(()=>{ const n=norm(q); if(!n) return CHAPTERS;
    return CHAPTERS.filter(c=>norm(c.name).includes(n)||norm(c.bn).includes(n)||norm(c.meaning).includes(n)||String(c.id)===q.trim()); },[q]);
  return <div className="wrap"><h1 className="page-title">{t.surahs}</h1><p className="sub">114 {t.surahs}</p>
    <label className="search">{I.search}<input value={q} onChange={e=>setQ(e.target.value)} placeholder={t.search}/></label>
    <div className="rows">{list.map(c=><SurahRow key={c.id} ch={c}/>)}</div>
    {!list.length && <p className="note">{t.noResults}</p>}</div>;
}
