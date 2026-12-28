"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CHAPTERS, POPULAR, RECITERS, T, chapterById, fmt, norm, reciterById } from "@/lib/data";
import { usePlayer } from "@/lib/player";
import { Avatar, I, ReciterCard, SurahRow } from "@/components/ui";

export default function Home(){
  const p=usePlayer(); const t=T[p.lang];
  const [q,setQ]=useState("");
  const query=norm(q);
  const surahResults=useMemo(()=>!query?[]:CHAPTERS.filter(c=>
    norm(c.name).includes(query)||norm(c.meaning).includes(query)||norm(c.bn).includes(query)||String(c.id)===q.trim()
  ).slice(0,20),[query,q]);
  const reciterResults=useMemo(()=>!query?[]:RECITERS.filter(r=>norm(r.name).includes(query)||norm(r.style).includes(query)),[query]);
  const cont=p.surahId?chapterById(p.surahId):null;
  const ratio=p.duration?Math.min(1,p.time/p.duration):0;
  return (
    <div className="wrap">
      <div className="topbar">
        <div className="wordmark">Quran Audio<i>.</i></div>
        <button className="text-btn" aria-label="theme" onClick={()=>p.setTheme(p.theme==="dark"?"light":"dark")}>
          {p.theme==="dark"?I.sun:I.moon}</button>
        <button className="text-btn" onClick={()=>p.setLang(p.lang==="en"?"bn":"en")}>{p.lang==="en"?"বাংলা":"EN"}</button>
      </div>
      <h1 className="big">{t.headline}</h1>
      <p className="sub">{t.sub}</p>
      <label className="search">{I.search}
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder={t.search} aria-label={t.search}/>
      </label>

      {query ? (
        <>
          <div className="sec-head"><h2>{t.searchResults}</h2></div>
          {reciterResults.length>0 && <div className="strip">{reciterResults.map(r=><ReciterCard key={r.id} rec={r}/>)}</div>}
          <div className="rows">{surahResults.map(c=><SurahRow key={c.id} ch={c}/>)}</div>
          {!surahResults.length && !reciterResults.length && <p className="note">{t.noResults}</p>}
        </>
      ) : (<>
        {cont && (
          <div className="continue">
            <div className="label">{t.continue}</div>
            <div className="row">
              <Avatar rec={p.reciter} size={56}/>
              <div className="info"><b>{p.lang==="bn"?cont.bn:cont.name}</b>
                <span>{p.reciter.name} · {p.reciter.style}</span></div>
              <button className="play-main" aria-label={p.playing?t.pause:t.play} onClick={p.toggle}>
                {p.playing?I.pause:I.play}</button>
            </div>
            <div className="progress"><i style={{width:`${ratio*100}%`}}/></div>
            <div className="times"><span>{fmt(p.time)}</span><span>{cont.ayahs} {t.ayahs}</span></div>
          </div>
        )}
        <div className="sec-head"><h2>{t.reciters}</h2><Link href="/reciters">{t.seeAll}</Link></div>
        <div className="strip">{RECITERS.slice(0,10).map(r=><ReciterCard key={r.id} rec={r}/>)}</div>
        <div className="grid-reciters">{RECITERS.slice(0,8).map(r=><ReciterCard key={r.id} rec={r}/>)}</div>
        <div className="sec-head"><h2>{t.popular}</h2><Link href="/surahs">{t.all114}</Link></div>
        <div className="rows">{POPULAR.map(id=><SurahRow key={id} ch={chapterById(id)}/>)}</div>
        {p.recent.length>0 && <>
          <div className="sec-head" style={{marginTop:34}}><h2>{t.recent}</h2><Link href="/recent">{t.seeAll}</Link></div>
          <div className="rows">{p.recent.slice(0,4).map((r,i)=>
            <SurahRow key={i} ch={chapterById(r.surah)} reciterId={r.reciter}/>)}</div>
        </>}
      </>)}
    </div>
  );
}
