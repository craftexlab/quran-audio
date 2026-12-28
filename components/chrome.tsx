"use client";
import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { T, chapterById } from "@/lib/data";
import { usePlayer } from "@/lib/player";
import { Avatar, I } from "./ui";
import FullPlayer from "./fullplayer";

export default function Chrome({children}:{children:React.ReactNode}){
  const p=usePlayer(); const t=T[p.lang]; const path=usePathname();
  const nav=[
    {href:"/",label:t.home,icon:I.home},
    {href:"/reciters",label:t.reciters,icon:I.users},
    {href:"/surahs",label:t.surahs,icon:I.book},
    {href:"/favorites",label:t.favorites,icon:I.heart},
  ];
  const active=(h:string)=> h==="/"?path==="/":path.startsWith(h);
  return (
    <div className="app">
      <aside className="sidebar">
        <Link href="/" className="wordmark">Quran Audio<i>.</i></Link>
        {nav.map(n=><Link key={n.href} href={n.href} className={"side-btn"+(active(n.href)?" active":"")}>{n.icon}{n.label}</Link>)}
        <div className="side-label">{t.library}</div>
        <Link href="/recent" className={"side-btn"+(active("/recent")?" active":"")}>{I.clock}{t.recent}</Link>
        <div className="spacer"/>
        <button className="side-btn" onClick={()=>p.setTheme(p.theme==="dark"?"light":"dark")}>
          {p.theme==="dark"?I.sun:I.moon}{p.theme==="dark"?t.light:t.dark}</button>
        <button className="side-btn" onClick={()=>p.setLang(p.lang==="en"?"bn":"en")}>
          {I.globe}{p.lang==="en"?"বাংলা":"English"}</button>
      </aside>
      <main className="main">
        <div className="page">{children}</div>
        {p.surahId && !p.playerOpen && <MiniPlayer/>}
        <nav className="bottom-nav">
          {nav.map(n=><Link key={n.href} href={n.href} className={active(n.href)?"active":""}>{n.icon}<span>{n.label}</span></Link>)}
        </nav>
      </main>
      {p.playerOpen && p.surahId && <FullPlayer/>}
    </div>
  );
}

function MiniViz(){
  const p=usePlayer(); const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    let raf=0; const data=new Uint8Array(64);
    const draw=()=>{
      raf=requestAnimationFrame(draw);
      const c=ref.current; if(!c) return;
      const g=c.getContext("2d"); if(!g) return;
      const an=p.analyser(); const W=c.width,H=c.height; g.clearRect(0,0,W,H);
      const accent=getComputedStyle(document.documentElement).getPropertyValue("--accent").trim()||"#35b18c";
      g.fillStyle=accent;
      const bars=5,bw=3,gap=3;
      for(let i=0;i<bars;i++){
        let v=0.18;
        if(an&&p.playing){ an.getByteFrequencyData(data); v=Math.max(0.12,(data[3+i*5]||0)/255); }
        else if(p.playing){ v=0.35+0.3*Math.abs(Math.sin(Date.now()/280+i)); }
        const h=Math.max(3,v*H);
        g.beginPath(); g.roundRect(i*(bw+gap),(H-h)/2,bw,h,2); g.fill();
      }
    };
    draw(); return ()=>cancelAnimationFrame(raf);
  },[p]);
  return <canvas ref={ref} width={27} height={20} className="mini-viz" aria-hidden/>;
}

function MiniPlayer(){
  const p=usePlayer(); const t=T[p.lang];
  const ch=chapterById(p.surahId!);
  const ratio=p.duration?Math.min(1,p.time/p.duration):0;
  return (
    <div className="mini" role="button" tabIndex={0} onClick={()=>p.setPlayerOpen(true)}
      onKeyDown={e=>{if(e.key==="Enter")p.setPlayerOpen(true);}}>
      <div className="mini-inner">
        <div className="mini-ring" style={{background:`conic-gradient(var(--accent) 0 ${ratio*100}%, var(--line) ${ratio*100}% 100%)`}}>
          <Avatar rec={p.reciter} size={42}/>
        </div>
        <div className="mini-info">
          <b>{p.lang==="bn"?ch.bn:ch.name}</b>
          <span>{p.restored?t.tapPlay:p.reciter.name}</span>
        </div>
        <MiniViz/>
        <button className="mini-pause" aria-label={p.playing?t.pause:t.play}
          onClick={e=>{e.stopPropagation();p.toggle();}}>{p.playing?I.pause:I.play}</button>
      </div>
    </div>
  );
}
