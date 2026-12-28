"use client";
import React, { useEffect, useState } from "react";
import { RECITERS, T, chapterById } from "@/lib/data";
import { usePlayer, Verse } from "@/lib/player";
import { Avatar, I } from "@/components/ui";

export default function SurahDetail({id}:{id:number}){
  const p=usePlayer(); const t=T[p.lang];
  const ch=chapterById(id);
  const [verses,setVerses]=useState<Verse[]>([]);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    let live=true; setLoading(true);
    fetch(`/api/quran?path=verses/by_chapter/${id}&language=bn&words=false&translations=161&fields=text_uthmani&per_page=300`)
      .then(r=>r.json()).then(d=>{ if(!live) return;
        setVerses((d.verses||[]).map((v:any)=>({key:v.verse_key,n:v.verse_number,arabic:v.text_uthmani,
          bn:(v.translations?.[0]?.text||"").replace(/<[^>]+>/g,""),words:[]}))); setLoading(false); })
      .catch(()=>{ if(live) setLoading(false); });
    return ()=>{ live=false; };
  },[id]);
  const isCurrent=p.surahId===id;
  return (
    <div className="wrap">
      <div className="label">{t.surah} {ch.id}</div>
      <h1 className="page-title">{p.lang==="bn"?ch.bn:ch.name} <span className="ar title-ar">{ch.arabic}</span></h1>
      <p className="sub">{ch.meaning} · {ch.ayahs} {t.ayahs} · {ch.place==="makkah"?t.makkiyah:t.madaniyah}</p>
      <div className="detail-actions">
        <button className="btn-main" onClick={()=>{ if(isCurrent&&p.mode==="surah") p.toggle(); else p.playSurah(p.reciter.id,id,"surah"); }}>
          {isCurrent&&p.playing&&p.mode==="surah"?I.pause:I.play}{t.fullSurah}</button>
        <button className="btn-ghost" onClick={()=>{ p.playSurah(p.reciter.id,id,"ayah",1); p.setPlayerOpen(true); }}>
          {t.ayahByAyah}</button>
        <button className={"btn-ghost icon"+(p.isFav(id,p.reciter.id)?" on":"")} aria-label="favorite"
          onClick={()=>p.toggleFav(id,p.reciter.id)}>{p.isFav(id,p.reciter.id)?I.heartFill:I.heart}</button>
      </div>
      <div className="sec-head"><h2>{t.reciters}</h2></div>
      <div className="strip">
        {RECITERS.map(r=>(
          <button key={r.id} className="reciter-card as-btn" onClick={()=>p.playSurah(r.id,id,p.mode)}>
            <Avatar rec={r} size={62} ring={p.reciter.id===r.id}/><b>{r.name}</b><span>{r.style}</span>
          </button>
        ))}
      </div>
      {loading && <p className="note">{t.loading}</p>}
      <div className="verse-list">
        {verses.map(v=>(
          <button key={v.key} className={"verse-row"+(isCurrent&&p.ayah===v.n?" current":"")}
            onClick={()=>{ if(isCurrent) p.playAyah(v.n); else p.playSurah(p.reciter.id,id,"ayah",v.n); }}>
            <span className="num">{v.n}</span>
            <span className="verse-text">
              <span className="ar verse-ar" dir="rtl">{v.arabic}</span>
              <span className="verse-bn">{v.bn}</span>
            </span>
          </button>
        ))}
      </div>
      <p className="source">{t.translationSource}</p>
    </div>
  );
}
