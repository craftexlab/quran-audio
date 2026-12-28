"use client";
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { CHAPTERS, Lang, RECITERS, Reciter, chapterById, pad3, reciterById } from "./data";

const API = "/api/quran?path=";
export interface Verse { key:string; n:number; arabic:string; bn:string; words:string[] }
export interface Stamp { ayah:number; from:number; to:number; segments:[number,number,number][] }
export type Mode = "surah"|"ayah";
interface Fav { surah:number; reciter:string }

interface PlayerState {
  reciter:Reciter; surahId:number|null; mode:Mode; playing:boolean; loading:boolean;
  time:number; duration:number; ayah:number; verses:Verse[]; stamps:Stamp[];
  speed:number; repeat:boolean; sleepMin:number; favs:Fav[]; recent:Fav[];
  theme:"dark"|"light"; lang:Lang; playerOpen:boolean; restored:boolean; error:string;
  analyser:()=>AnalyserNode|null;
  playSurah:(reciterId:string,surahId:number,mode?:Mode,startAyah?:number)=>void;
  toggle:()=>void; seek:(t:number)=>void; seekRatio:(r:number)=>void;
  next:()=>void; prev:()=>void; setSpeed:(s:number)=>void; setRepeat:(b:boolean)=>void;
  setSleep:(m:number)=>void; toggleFav:(surah:number,reciter:string)=>void; isFav:(surah:number,reciter:string)=>boolean;
  setTheme:(t:"dark"|"light")=>void; setLang:(l:Lang)=>void; setPlayerOpen:(b:boolean)=>void;
  playAyah:(n:number)=>void; setMode:(m:Mode)=>void; switchReciter:(id:string)=>void;
}
const Ctx = createContext<PlayerState|null>(null);
export const usePlayer = () => { const c=useContext(Ctx); if(!c) throw new Error("player"); return c; };

const ls = {
  get<T>(k:string,d:T):T{ try{ const v=localStorage.getItem(k); return v?JSON.parse(v) as T:d; }catch{ return d; } },
  set(k:string,v:unknown){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch{} },
};

export function PlayerProvider({children}:{children:React.ReactNode}){
  const audioRef = useRef<HTMLAudioElement|null>(null);
  const ctxRef = useRef<AudioContext|null>(null);
  const analyserRef = useRef<AnalyserNode|null>(null);
  const reqRef = useRef(0);
  const sourcesRef = useRef<string[]>([]);
  const sourceIdxRef = useRef(0);
  const ayahUrlsRef = useRef<string[]>([]);
  const stateRef = useRef<any>({});
  const sleepAtRef = useRef<number>(0);
  const intentRef = useRef(false);

  const [reciter,setReciter] = useState<Reciter>(RECITERS[0]);
  const [surahId,setSurahId] = useState<number|null>(null);
  const [mode,setModeState] = useState<Mode>("surah");
  const [playing,setPlaying] = useState(false);
  const [loading,setLoading] = useState(false);
  const [time,setTime] = useState(0);
  const [duration,setDuration] = useState(0);
  const [ayah,setAyah] = useState(1);
  const [verses,setVerses] = useState<Verse[]>([]);
  const [stamps,setStamps] = useState<Stamp[]>([]);
  const [speed,setSpeedState] = useState(1);
  const [repeat,setRepeat] = useState(false);
  const [sleepMin,setSleepMin] = useState(0);
  const [favs,setFavs] = useState<Fav[]>([]);
  const [recent,setRecent] = useState<Fav[]>([]);
  const [theme,setThemeState] = useState<"dark"|"light">("dark");
  const [lang,setLangState] = useState<Lang>("en");
  const [playerOpen,setPlayerOpen] = useState(false);
  const [restored,setRestored] = useState(false);
  const [error,setError] = useState("");
  stateRef.current = {reciter,surahId,mode,ayah,repeat,speed,playing};

  const ensureAudio = () => {
    if(!audioRef.current){
      const a = new Audio(); a.crossOrigin="anonymous"; a.preload="auto"; audioRef.current=a;
      a.addEventListener("timeupdate",()=>{
        setTime(a.currentTime);
        const st=stateRef.current;
        if(st.mode==="surah" && stampsRef.current.length){
          const ms=a.currentTime*1000;
          const s=stampsRef.current.find(x=>ms>=x.from&&ms<x.to);
          if(s && s.ayah!==st.ayah) setAyah(s.ayah);
        }
        if(sleepAtRef.current && Date.now()>sleepAtRef.current){ a.pause(); sleepAtRef.current=0; setSleepMin(0); }
      });
      a.addEventListener("loadedmetadata",()=>setDuration(a.duration||0));
      a.addEventListener("durationchange",()=>setDuration(a.duration||0));
      a.addEventListener("play",()=>{setPlaying(true);setLoading(false);});
      a.addEventListener("pause",()=>setPlaying(false));
      a.addEventListener("waiting",()=>setLoading(true));
      a.addEventListener("playing",()=>setLoading(false));
      a.addEventListener("ended",()=>onEnded());
      a.addEventListener("error",()=>onAudioError());
    }
    return audioRef.current;
  };
  const stampsRef = useRef<Stamp[]>([]);
  useEffect(()=>{ stampsRef.current=stamps; },[stamps]);

  const ensureAnalyser = () => {
    try{
      const a=ensureAudio();
      if(!ctxRef.current){
        const AC = window.AudioContext || (window as any).webkitAudioContext;
        if(!AC) return null;
        ctxRef.current = new AC();
        const src = ctxRef.current.createMediaElementSource(a);
        analyserRef.current = ctxRef.current.createAnalyser();
        analyserRef.current.fftSize = 256; analyserRef.current.smoothingTimeConstant = 0.82;
        src.connect(analyserRef.current); analyserRef.current.connect(ctxRef.current.destination);
      }
      if(ctxRef.current.state==="suspended") ctxRef.current.resume().catch(()=>{});
      return analyserRef.current;
    }catch{ return null; }
  };

  const savePosition = useCallback(()=>{
    const a=audioRef.current; const st=stateRef.current;
    if(!st.surahId) return;
    ls.set("qa_playback",{reciter:st.reciter.id,surah:st.surahId,mode:st.mode,ayah:st.ayah,
      time:a?a.currentTime:0,speed:st.speed,repeat:st.repeat});
  },[]);
  useEffect(()=>{ const i=setInterval(savePosition,3000); return ()=>clearInterval(i); },[savePosition]);
  useEffect(()=>{ const h=()=>savePosition(); window.addEventListener("beforeunload",h);
    document.addEventListener("visibilitychange",h); return ()=>{window.removeEventListener("beforeunload",h);document.removeEventListener("visibilitychange",h);} },[savePosition]);

  // init from storage
  useEffect(()=>{
    setFavs(ls.get("tilawat_favs",[])); setRecent(ls.get("tilawat_recent",[]));
    const th=ls.get<string>("quran_audio_theme","dark"); setThemeState(th==="light"?"light":"dark");
    document.documentElement.dataset.theme = th==="light"?"light":"dark";
    const lg=ls.get<string>("tilawat_lang","en"); setLangState(lg==="bn"?"bn":"en");
    const saved=ls.get<any>("qa_playback",null);
    if(saved && saved.surah){
      const rec=reciterById(saved.reciter||"afasy");
      setReciter(rec); setSurahId(saved.surah); setModeState(saved.mode==="ayah"?"ayah":"surah");
      setAyah(saved.ayah||1); setSpeedState(saved.speed||1); setRepeat(!!saved.repeat); setRestored(true);
      loadTrack(rec,saved.surah,saved.mode==="ayah"?"ayah":"surah",saved.ayah||1,false,saved.time||0);
    }
    if("serviceWorker" in navigator && process.env.NODE_ENV==="production"){
      navigator.serviceWorker.register("/sw.js").catch(()=>{});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  async function fetchVerses(surah:number,token:number){
    try{
      const r=await fetch(`${API}verses/by_chapter/${surah}&language=bn&words=true&word_fields=text_uthmani&translations=161&fields=text_uthmani&per_page=300`);
      const d=await r.json();
      if(token!==reqRef.current) return;
      const vs:Verse[]=(d.verses||[]).map((v:any)=>({
        key:v.verse_key, n:v.verse_number, arabic:v.text_uthmani,
        bn:(v.translations?.[0]?.text||"").replace(/<[^>]+>/g,""),
        words:(v.words||[]).filter((w:any)=>w.char_type_name==="word").map((w:any)=>w.text_uthmani||w.text),
      }));
      setVerses(vs);
    }catch{ if(token===reqRef.current) setVerses([]); }
  }

  async function loadTrack(rec:Reciter,surah:number,m:Mode,startAyah=1,autoplay=true,resumeTime=0){
    const token=++reqRef.current;
    setReciter(rec); setSurahId(surah); setModeState(m); setAyah(startAyah);
    setError(""); setLoading(true); setTime(0); setDuration(0); setStamps([]); stampsRef.current=[];
    fetchVerses(surah,token);
    const a=ensureAudio(); a.pause(); a.playbackRate=stateRef.current.speed||1;
    try{
      if(m==="ayah"){
        const ayahId=rec.ayahId??7;
        const r=await fetch(`${API}recitations/${ayahId}/by_chapter/${surah}&per_page=300`);
        const d=await r.json(); if(token!==reqRef.current) return;
        ayahUrlsRef.current=(d.audio_files||[]).map((f:any)=>f.url.startsWith("http")?f.url:"https://verses.quran.com/"+f.url);
        if(!ayahUrlsRef.current.length) throw new Error("no ayah audio");
        sourcesRef.current=[ayahUrlsRef.current[startAyah-1]]; sourceIdxRef.current=0;
      } else {
        const sources:string[]=[]; let stampsData:Stamp[]=[];
        if(rec.quranId){
          try{
            const r=await fetch(`${API}chapter_recitations/${rec.quranId}/${surah}&segments=true`);
            const d=await r.json();
            if(d.audio_file?.audio_url) sources.push(d.audio_file.audio_url);
            if(Array.isArray(d.audio_file?.timestamps)){
              stampsData=d.audio_file.timestamps.map((t:any)=>({
                ayah:parseInt(String(t.verse_key).split(":")[1],10),
                from:t.timestamp_from,to:t.timestamp_to,segments:t.segments||[]}));
            }
          }catch{}
        }
        if(rec.mp) sources.push(rec.mp+pad3(surah)+".mp3");
        if(token!==reqRef.current) return;
        if(!sources.length) throw new Error("no audio source");
        sourcesRef.current=sources; sourceIdxRef.current=0;
        setStamps(stampsData); stampsRef.current=stampsData;
      }
      a.src=sourcesRef.current[0];
      if(resumeTime>0 && m==="surah"){
        const seekOnce=()=>{ try{a.currentTime=resumeTime;}catch{} a.removeEventListener("loadedmetadata",seekOnce); };
        a.addEventListener("loadedmetadata",seekOnce);
      }
      intentRef.current=autoplay;
      if(autoplay){ ensureAnalyser(); await a.play().catch(()=>setLoading(false)); }
      else setLoading(false);
      pushRecent(rec.id,surah);
      updateMediaSession(rec,surah);
    }catch(e){
      if(token===reqRef.current){ setLoading(false); setError("audio"); }
    }
  }

  function pushRecent(reciterId:string,surah:number){
    setRecent(prev=>{
      const next=[{surah,reciter:reciterId},...prev.filter(r=>!(r.surah===surah&&r.reciter===reciterId))].slice(0,12);
      ls.set("tilawat_recent",next); return next;
    });
  }

  function onAudioError(){
    const a=audioRef.current; if(!a||!a.src) return;
    // CORS/visualizer must never break playback: retry without crossOrigin, then next source
    if(a.crossOrigin){ a.crossOrigin=null as any; const src=a.src; a.src=src; if(intentRef.current) a.play().catch(()=>{}); return; }
    if(sourceIdxRef.current < sourcesRef.current.length-1){
      sourceIdxRef.current++; a.src=sourcesRef.current[sourceIdxRef.current]; if(intentRef.current) a.play().catch(()=>{});
    } else { setLoading(false); setPlaying(false); setError("audio"); }
  }

  function onEnded(){
    const st=stateRef.current; if(!st.surahId) return;
    if(st.mode==="ayah"){
      const total=chapterById(st.surahId).ayahs;
      if(st.ayah<total){ playAyahInternal(st.ayah+1); return; }
      if(st.repeat){ playAyahInternal(1); return; }
      nextSurah(); return;
    }
    if(st.repeat){ const a=ensureAudio(); a.currentTime=0; a.play().catch(()=>{}); return; }
    nextSurah();
  }
  function nextSurah(){ const st=stateRef.current; if(st.surahId&&st.surahId<114) loadTrack(st.reciter,st.surahId+1,st.mode,1,true); }
  function prevSurah(){ const st=stateRef.current; if(st.surahId&&st.surahId>1) loadTrack(st.reciter,st.surahId-1,st.mode,1,true); }

  function playAyahInternal(n:number){
    const a=ensureAudio(); setAyah(n);
    const url=ayahUrlsRef.current[n-1]; if(!url) return;
    sourcesRef.current=[url]; sourceIdxRef.current=0;
    a.src=url; a.playbackRate=stateRef.current.speed||1; intentRef.current=true;
    ensureAnalyser(); a.play().catch(()=>setLoading(false));
  }

  const playSurah=useCallback((reciterId:string,surah:number,m:Mode="surah",startAyah=1)=>{
    setRestored(false); loadTrack(reciterById(reciterId),surah,m,startAyah,true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  const toggle=useCallback(()=>{
    const a=ensureAudio(); const st=stateRef.current;
    if(!st.surahId) return;
    if(a.paused){ setRestored(false); intentRef.current=true; ensureAnalyser(); a.play().catch(()=>{}); }
    else { intentRef.current=false; a.pause(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  const seek=useCallback((t:number)=>{ const a=ensureAudio(); try{a.currentTime=Math.max(0,t);}catch{} setTime(t); },[]);
  const seekRatio=useCallback((r:number)=>{ const a=ensureAudio(); if(a.duration) seek(r*a.duration); },[seek]);

  const playAyah=useCallback((n:number)=>{
    const st=stateRef.current; if(!st.surahId) return; setRestored(false);
    if(st.mode==="ayah"){ if(ayahUrlsRef.current.length) playAyahInternal(n); else loadTrack(st.reciter,st.surahId,"ayah",n,true); return; }
    const s=stampsRef.current.find(x=>x.ayah===n);
    if(s){ setAyah(n); seek(s.from/1000+0.05); const a=ensureAudio(); if(a.paused){ensureAnalyser();a.play().catch(()=>{});} }
    else loadTrack(st.reciter,st.surahId,"ayah",n,true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[seek]);

  const setMode=useCallback((m:Mode)=>{
    const st=stateRef.current; if(!st.surahId||m===st.mode) return; setRestored(false);
    loadTrack(st.reciter,st.surahId,m,st.ayah,true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  const switchReciter=useCallback((id:string)=>{
    const st=stateRef.current; const rec=reciterById(id);
    if(!st.surahId){ setReciter(rec); return; }
    const a=audioRef.current; const pos=a?a.currentTime:0;
    loadTrack(rec,st.surahId,st.mode,st.ayah,true,st.mode==="surah"?pos:0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);

  function updateMediaSession(rec:Reciter,surah:number){
    try{
      if(!("mediaSession" in navigator)) return;
      const ch=chapterById(surah);
      navigator.mediaSession.metadata=new MediaMetadata({
        title:`${ch.id}. ${ch.name}`, artist:rec.name, album:"Quran Audio",
        artwork:[{src:rec.img,sizes:"512x512",type:"image/jpeg"}]});
      navigator.mediaSession.setActionHandler("play",()=>toggle());
      navigator.mediaSession.setActionHandler("pause",()=>toggle());
      navigator.mediaSession.setActionHandler("nexttrack",()=>nextSurah());
      navigator.mediaSession.setActionHandler("previoustrack",()=>prevSurah());
      navigator.mediaSession.setActionHandler("seekto",(d:any)=>{ if(d.seekTime!=null) seek(d.seekTime); });
    }catch{}
  }

  const value:PlayerState={
    reciter,surahId,mode,playing,loading,time,duration,ayah,verses,stamps,speed,repeat,sleepMin,
    favs,recent,theme,lang,playerOpen,restored,error,
    analyser:()=>analyserRef.current,
    playSurah,toggle,seek,seekRatio,
    next:nextSurah,prev:prevSurah,
    setSpeed:(s)=>{setSpeedState(s);const a=audioRef.current;if(a)a.playbackRate=s;},
    setRepeat:(b)=>setRepeat(b),
    setSleep:(m)=>{setSleepMin(m);sleepAtRef.current=m?Date.now()+m*60000:0;},
    toggleFav:(surah,rec)=>setFavs(prev=>{
      const i=prev.findIndex(f=>f.surah===surah&&f.reciter===rec);
      const next=i>=0?prev.filter((_,x)=>x!==i):[...prev,{surah,reciter:rec}];
      ls.set("tilawat_favs",next); return next;}),
    isFav:(surah,rec)=>favs.some(f=>f.surah===surah&&f.reciter===rec),
    setTheme:(t)=>{setThemeState(t);document.documentElement.dataset.theme=t;ls.set("quran_audio_theme",t);},
    setLang:(l)=>{setLangState(l);ls.set("tilawat_lang",l);},
    setPlayerOpen,playAyah,setMode,switchReciter,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export { CHAPTERS };
