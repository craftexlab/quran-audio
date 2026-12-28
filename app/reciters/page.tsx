"use client";
import { RECITERS, T } from "@/lib/data";
import { usePlayer } from "@/lib/player";
import { ReciterCard } from "@/components/ui";
export default function Reciters(){
  const p=usePlayer(); const t=T[p.lang];
  return <div className="wrap"><h1 className="page-title">{t.reciters}</h1>
    <p className="sub">{RECITERS.length} {t.reciters}</p>
    <div className="grid-all">{RECITERS.map(r=><ReciterCard key={r.id} rec={r}/>)}</div></div>;
}
