"use client";
import React, { useState } from "react";
import Link from "next/link";
import { Chapter, RECITERS, Reciter, T, chapterById } from "@/lib/data";
import { usePlayer } from "@/lib/player";

export const I = {
  home:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>,
  users:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/><circle cx="17.5" cy="9" r="2.5"/><path d="M16 15.2c2.6.3 4.6 1.8 5.5 4.8"/></svg>,
  book:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 5h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/><path d="M22 5h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/></svg>,
  heart:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20.5C7 16.5 3 13.3 3 9.3 3 6.4 5.2 4.5 7.7 4.5c1.5 0 3 .8 4.3 2.4C13.3 5.3 14.8 4.5 16.3 4.5 18.8 4.5 21 6.4 21 9.3c0 4-4 7.2-9 11.2z"/></svg>,
  heartFill:<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20.5C7 16.5 3 13.3 3 9.3 3 6.4 5.2 4.5 7.7 4.5c1.5 0 3 .8 4.3 2.4C13.3 5.3 14.8 4.5 16.3 4.5 18.8 4.5 21 6.4 21 9.3c0 4-4 7.2-9 11.2z"/></svg>,
  play:<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>,
  pause:<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>,
  next:<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg>,
  prev:<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg>,
  search:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>,
  moon:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>,
  sun:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>,
  globe:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>,
  clock:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>,
  repeat:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>,
  chevD:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>,
  share:<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/></svg>,
};

export function Avatar({rec,size=62,ring=false}:{rec:Reciter;size?:number;ring?:boolean}){
  const [err,setErr]=useState(false);
  const initials=rec.name.split(" ").filter(w=>/[A-Za-z]/.test(w[0])).slice(0,2).map(w=>w[0]).join("");
  if(err) return <div className={"avatar-fallback"+(ring?" ring":"")} style={{width:size,height:size,fontSize:size*0.32}}>{initials}</div>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={"avatar"+(ring?" ring":"")} src={rec.img} alt={rec.name} width={size} height={size}
    style={{width:size,height:size}} onError={()=>setErr(true)} loading="lazy"/>;
}

export function SurahRow({ch,reciterId}:{ch:Chapter;reciterId?:string}){
  const p=usePlayer(); const t=T[p.lang];
  const rid=reciterId||p.reciter.id;
  const isCurrent=p.surahId===ch.id && p.reciter.id===rid;
  return (
    <div className={"srow"+(isCurrent?" playing":"")}>
      <div className="num">{ch.id}</div><span className="dot"/>
      <button className="srow-main" onClick={()=>{ if(isCurrent){p.toggle();} else p.playSurah(rid,ch.id,p.mode); }}>
        <span className="info"><b>{p.lang==="bn"?ch.bn:ch.name}</b>
        <span>{ch.ayahs} {t.ayahs} · {ch.place==="makkah"?t.makkiyah:t.madaniyah}{isCurrent&&p.playing?" · ▶":""}</span></span>
      </button>
      <Link className="ar srow-ar" href={`/surah/${ch.id}`} aria-label={ch.name}>{ch.arabic}</Link>
      <button className={"fav-btn"+(p.isFav(ch.id,rid)?" on":"")} aria-label="favorite"
        onClick={()=>p.toggleFav(ch.id,rid)}>{p.isFav(ch.id,rid)?I.heartFill:I.heart}</button>
    </div>
  );
}

export function ReciterCard({rec}:{rec:Reciter}){
  const p=usePlayer();
  return (
    <Link href={`/reciter/${rec.id}`} className="reciter-card">
      <Avatar rec={rec} size={62} ring={p.reciter.id===rec.id}/>
      <b>{rec.name}</b><span>{rec.style}</span>
    </Link>
  );
}
export { RECITERS, chapterById };
