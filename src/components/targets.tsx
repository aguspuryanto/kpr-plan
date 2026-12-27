"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/db";
import type { AppSettings, Transaction } from "@/lib/types";
import { rupiah } from "@/lib/finance";
export function Targets() {
  const [s,setS]=useState<AppSettings|null>(null);const [tx,setTx]=useState<Transaction[]>([]);
  useEffect(()=>{db.settings.get("main").then(x=>setS(x??null));db.transactions.toArray().then(setTx);},[]);
  if(!s)return <div className="panel p-6">Memuat...</div>;
  const saved=tx.filter(t=>t.type==="saving"&&!t.deletedAt).reduce((a,t)=>a+t.amount,0);
  const rows=Array.from({length:s.months},(_,i)=>{const d=new Date(s.startDate+"T00:00:00");d.setMonth(d.getMonth()+i);const key=d.toISOString().slice(0,7);const actual=tx.filter(t=>t.type==="saving"&&t.date.startsWith(key)&&!t.deletedAt).reduce((a,t)=>a+t.amount,0);return {month:d.toLocaleDateString("id-ID",{month:"long",year:"numeric"}),target:s.target/s.months,actual};});
  return <div className="space-y-5"><div><p className="text-sm muted">Rencana dan realisasi</p><h1 className="text-2xl font-extrabold">Target 8 Bulan</h1></div>
    <div className="panel p-4"><p className="text-sm muted">Total dana terkumpul</p><p className="mt-1 text-2xl font-extrabold text-emerald-700">{rupiah(saved)}</p><p className="mt-1 text-sm muted">Sisa {rupiah(Math.max(0,s.target-saved))}</p><div className="progress mt-4"><span style={{width:`${Math.min(100,saved/s.target*100)}%`}}/></div></div>
    <div className="panel overflow-hidden"><div className="border-b p-4 font-bold">Rencana bulanan</div>{rows.map((r,i)=><div key={i} className="flex items-center justify-between gap-3 border-b p-4 last:border-0"><div><p className="text-sm font-semibold">{r.month}</p><p className="text-xs muted">Target {rupiah(r.target)}</p></div><div className="text-right"><p className="text-sm font-bold">{rupiah(r.actual)}</p><p className={`text-xs ${r.actual>=r.target?"text-emerald-700":"muted"}`}>{r.actual>=r.target?"Target tercapai":"Kurang "+rupiah(r.target-r.actual)}</p></div></div>)}</div>
  </div>;
}