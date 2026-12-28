"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { TAFSIRS, T, chapterById, fmt, reciterById, RECITERS } from "@/lib/data";
import { usePlayer } from "@/lib/player";
import { Avatar, I } from "./ui";

type Tab="player"|"ayah"|"tafsir";

export default function FullPlayer(){
  const p=usePlayer(); const t=T[p.lang];
  const [tab,setTab]=useState<Tab>("player");
  const ch=chapterById(p.surahId!);
  useEffect(()=>{ document.body.style.overflow="hidden"; return ()=>{document.body.style.overflow="";}; },[]);
  return (
    <div className="fullplayer" role="dialog" aria-label={t.nowPlaying}>
      <div className="fp-top">
        <button className="icon-btn" aria-label="close" onClick={()=>p.setPlayerOpen(false)}>{I.chevD}</button>
        <div className="fp-lbl">{t.nowPlaying}</div>
        <button className="icon-btn" aria-label="share" onClick={()=>{
          const url=`${location.origin}/surah/${ch.id}`;
          if(navigator.share) navigator.share({title:`${ch.name} — Quran Audio`,url}).catch(()=>{});
          else navigator.clipboard?.writeText(url).catch(()=>{});
        }}>{I.share}</button>
      </div>
      <div className="fp-tabs">
        <button className={tab==="player"?"active":""} onClick={()=>setTab("player")}>{t.nowPlaying}</button>
        <button className={tab==="ayah"?"active":""} onClick={()=>setTab("ayah")}>আয়াত</button>
        <button className={tab==="tafsir"?"active":""} onClick={()=>setTab("tafsir")}>বাংলা তাফসীর</button>
      </div>
      {tab==="player" && <PlayerTab/>}
      {tab==="ayah" && <AyahTab/>}
      {tab==="tafsir" && <TafsirTab/>}
      <PlayerBar/>
    </div>
  );
}

function VizRing(){
  const p=usePlayer(); const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    let raf=0; const data=new Uint8Array(128);
    const draw=()=>{
      raf=requestAnimationFrame(draw);
      const c=ref.current; if(!c) return;
      const g=c.getContext("2d"); if(!g) return;
      const S=c.width,cx=S/2,cy=S/2,r1=S*0.375;
      g.clearRect(0,0,S,S);
      const cs=getComputedStyle(document.documentElement);
      const accent=cs.getPropertyValue("--accent").trim()||"#35b18c";
      const dim=cs.getPropertyValue("--viz-dim").trim()||"#3a3c3a";
      const an=p.analyser();
      if(an&&p.playing) an.getByteFrequencyData(data);
      const N=84;
      for(let i=0;i<N;i++){
        const a=(i/N)*Math.PI*2-Math.PI/2;
        let v:number;
        if(an&&p.playing) v=(data[Math.floor(i/N*70)+2]||0)/255;
        else if(p.playing) v=0.25+0.35*Math.abs(Math.sin(Date.now()/420+i*0.7));
        else v=0.12+0.1*Math.abs(Math.sin(i*1.55));
        const h=S*0.016+v*S*0.085;
        g.strokeStyle=i%7===0?accent:dim; g.lineWidth=S*0.0075; g.lineCap="round";
        g.beginPath();
        g.moveTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);
        g.lineTo(cx+Math.cos(a)*(r1+h),cy+Math.sin(a)*(r1+h));
        g.stroke();
      }
    };
    draw(); return ()=>cancelAnimationFrame(raf);
  },[p]);
  return (
    <div className="viz-wrap">
      <canvas ref={ref} width={640} height={640} className="viz-canvas" aria-hidden/>
      <div className="viz-center"><Avatar rec={p.reciter} size={400}/></div>
    </div>
  );
}

function WaveSeek(){
  const p=usePlayer(); const ref=useRef<HTMLDivElement>(null);
  const bars=useMemo(()=>Array.from({length:90},(_,i)=>5+Math.abs(Math.sin(i*0.62))*20+((i*29)%8)),[]);
  const ratio=p.duration?Math.min(1,p.time/p.duration):0;
  const seekFromEvent=(e:React.PointerEvent)=>{
    const el=ref.current; if(!el) return;
    const r=el.getBoundingClientRect();
    p.seekRatio(Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)));
  };
  return (
    <div>
      <div className="wave" ref={ref} role="slider" aria-label="seek" tabIndex={0}
        onPointerDown={e=>{ (e.target as HTMLElement).setPointerCapture?.(e.pointerId); seekFromEvent(e); }}
        onPointerMove={e=>{ if(e.buttons) seekFromEvent(e); }}>
        {bars.map((h,i)=>{
          const cls=i/bars.length<ratio?"played":(Math.abs(i/bars.length-ratio)<1/bars.length?"head":"");
          return <i key={i} className={cls} style={{height:h}}/>;
        })}
      </div>
      <div className="times"><span>{fmt(p.time)}</span><span>{p.duration?"-"+fmt(Math.max(0,p.duration-p.time)):"0:00"}</span></div>
    </div>
  );
}

function PlayerTab(){
  const p=usePlayer(); const t=T[p.lang];
  const ch=chapterById(p.surahId!);
  const next=ch.id<114?chapterById(ch.id+1):null;
  const speeds=[0.75,1,1.25,1.5];
  const sleeps=[0,15,30,60];
  return (
    <div className="fp-body fp-player">
      <div className="fp-left"><VizRing/></div>
      <div className="fp-right">
        <div className="np-kicker">{t.surah} {ch.id} · {t.ayah} {p.ayah}/{ch.ayahs}</div>
        <h1 className="np-title">{p.lang==="bn"?ch.bn:ch.name}<span className="ar">{ch.arabic}</span></h1>
        <p className="np-sub">{p.reciter.name} · {p.reciter.style}</p>
        <WaveSeek/>
        <div className="chips">
          <button className="chip" onClick={()=>{const i=speeds.indexOf(p.speed);p.setSpeed(speeds[(i+1)%speeds.length]);}}>{p.speed}x</button>
          <button className={"chip"+(p.repeat?" active":"")} onClick={()=>p.setRepeat(!p.repeat)}>{t.repeat}</button>
          <button className={"chip"+(p.sleepMin?" active":"")}
            onClick={()=>{const i=sleeps.indexOf(p.sleepMin);p.setSleep(sleeps[(i+1)%sleeps.length]);}}>
            {t.sleep}{p.sleepMin?` ${p.sleepMin} ${t.minutes}`:""}</button>
          <button className={"chip"+(p.mode==="ayah"?" active":"")}
            onClick={()=>p.setMode(p.mode==="ayah"?"surah":"ayah")}>{t.ayahByAyah}</button>
        </div>
        {next && <>
          <h2 className="np-sec">{t.upNext}</h2>
          <button className="next-row" onClick={()=>p.playSurah(p.reciter.id,next.id,p.mode)}>
            <span className="num">{next.id}</span>
            <span className="info"><b>{p.lang==="bn"?next.bn:next.name}</b><span>{next.ayahs} {t.ayahs}</span></span>
            <span className="ar">{next.arabic}</span>
          </button>
        </>}
        <h2 className="np-sec">{t.switchReciter}</h2>
        <div className="switch-strip">
          {RECITERS.map(r=>(
            <button key={r.id} className={"switch"+(r.id===p.reciter.id?" current":"")} onClick={()=>p.switchReciter(r.id)}>
              <Avatar rec={r} size={52} ring={r.id===p.reciter.id}/><b>{r.name.split(" ").slice(0,2).join(" ")}</b>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function AyahTab(){
  const p=usePlayer(); const t=T[p.lang];
  const listRef=useRef<HTMLDivElement>(null);
  const userScrollAt=useRef(0);
  useEffect(()=>{
    const el=listRef.current?.querySelector<HTMLElement>(`[data-ayah="${p.ayah}"]`);
    if(el && Date.now()-userScrollAt.current>4000)
      el.scrollIntoView({behavior:"smooth",block:"center"});
  },[p.ayah]);
  const stamp=p.stamps.find(s=>s.ayah===p.ayah);
  const ms=p.time*1000;
  const currentWord=stamp?stamp.segments.findIndex(s=>ms>=s[1]&&ms<s[2]):-1;
  return (
    <div className="fp-body ayah-list" ref={listRef}
      onWheel={()=>{userScrollAt.current=Date.now();}}
      onTouchMove={()=>{userScrollAt.current=Date.now();}}>
      {!p.reciter.ayahId && p.mode==="ayah" && <p className="note">{t.ayahAudioNote}</p>}
      {!p.verses.length && <p className="note">{t.loading}</p>}
      {p.verses.map(v=>{
        const cls=v.n===p.ayah?"current":(v.n<p.ayah?"done":"");
        return (
          <button key={v.key} data-ayah={v.n} className={"ayah-block "+cls} onClick={()=>p.playAyah(v.n)}>
            <span className="ayah-no">{t.ayah.toUpperCase()} {v.n}</span>
            <span className="ayah-ar ar" dir="rtl">
              {v.n===p.ayah && stamp && v.words.length
                ? v.words.map((w,i)=>(
                    <span key={i} className={"w"+(i<currentWord?" sung":i===currentWord?" now":"")}>{w} </span>))
                : v.arabic}
            </span>
            <span className="ayah-bn">{v.bn}</span>
          </button>
        );
      })}
    </div>
  );
}

function TafsirTab(){
  const p=usePlayer(); const t=T[p.lang];
  const [tafsirId,setTafsirId]=useState(166);
  const [selected,setSelected]=useState<number|null>(null);
  const [text,setText]=useState("");
  const [loading,setLoading]=useState(false);
  const [err,setErr]=useState(false);
  const ayahN=selected??p.ayah;
  const verse=p.verses.find(v=>v.n===ayahN);
  const ch=chapterById(p.surahId!);
  useEffect(()=>{ setSelected(null); },[p.surahId]);
  useEffect(()=>{
    let live=true; setLoading(true); setErr(false);
    fetch(`/api/quran?path=tafsirs/${tafsirId}/by_ayah/${p.surahId}:${ayahN}`)
      .then(r=>r.json())
      .then(d=>{ if(!live) return;
        const raw=d?.tafsir?.text||"";
        const clean=raw.replace(/<br\s*\/?>/gi,"\n").replace(/<\/p>/gi,"\n\n").replace(/<[^>]+>/g,"")
          .replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"').trim();
        setText(clean); setLoading(false);
      })
      .catch(()=>{ if(live){ setErr(true); setLoading(false); } });
    return ()=>{ live=false; };
  },[tafsirId,p.surahId,ayahN]);
  const meta=TAFSIRS.find(x=>x.id===tafsirId)!;
  return (
    <div className="fp-body tafsir-body">
      <div className="ayah-card">
        <div className="ayah-no accent">{t.surah.toUpperCase()} {ch.id} · {t.ayah.toUpperCase()} {ayahN}</div>
        <div className="ayah-ar-big ar" dir="rtl">{verse?.arabic||"…"}</div>
        <div className="ayah-bn-big">{verse?.bn||""}</div>
        <div className="tafsir-nav">
          <button className="chip" disabled={ayahN<=1} onClick={()=>setSelected(Math.max(1,ayahN-1))}>← {t.ayah} {Math.max(1,ayahN-1)}</button>
          {selected!==null && selected!==p.ayah &&
            <button className="chip active" onClick={()=>setSelected(null)}>{t.nowPlaying}: {p.ayah}</button>}
          <button className="chip" disabled={ayahN>=ch.ayahs} onClick={()=>setSelected(Math.min(ch.ayahs,ayahN+1))}>{t.ayah} {ayahN+1} →</button>
        </div>
      </div>
      <div className="tafsir-label">{t.tafsirChoose}</div>
      <div className="chips scroll-x">
        {TAFSIRS.map(x=>(
          <button key={x.id} className={"chip bn-chip"+(x.id===tafsirId?" active":"")} onClick={()=>setTafsirId(x.id)}>{x.bn}</button>
        ))}
      </div>
      {loading && <p className="note">{t.loading}</p>}
      {err && <p className="note">{t.error}</p>}
      {!loading && !err && <div className="tafsir-text">{text.split(/\n{2,}/).map((para,i)=><p key={i}>{para}</p>)}</div>}
      <div className="source">{t.source}: {meta.name} ({meta.source}), via Quran.com.<br/>{t.translationSource}</div>
    </div>
  );
}

function PlayerBar(){
  const p=usePlayer(); const t=T[p.lang];
  const ch=chapterById(p.surahId!);
  const ratio=p.duration?Math.min(1,p.time/p.duration):0;
  return (
    <div className="playerbar">
      <div className="progress"><i style={{width:`${ratio*100}%`}}/></div>
      <div className="times"><span>{fmt(p.time)}</span><span>{t.ayah} {p.ayah}/{ch.ayahs}</span></div>
      <div className="controls">
        <button className={"side"+(p.repeat?" on":"")} aria-label={t.repeat} onClick={()=>p.setRepeat(!p.repeat)}>{I.repeat}</button>
        <button className="skip" aria-label="previous" onClick={p.prev}>{I.prev}</button>
        <button className="big-play" aria-label={p.playing?t.pause:t.play} onClick={p.toggle}>{p.playing?I.pause:I.play}</button>
        <button className="skip" aria-label="next" onClick={p.next}>{I.next}</button>
        <button className={"side"+(p.isFav(ch.id,p.reciter.id)?" on":"")} aria-label="favorite"
          onClick={()=>p.toggleFav(ch.id,p.reciter.id)}>{p.isFav(ch.id,p.reciter.id)?I.heartFill:I.heart}</button>
      </div>
      {p.error && <p className="note center">{t.error}</p>}
    </div>
  );
}
