"use client";
import { useEffect,useState } from "react";
import { db,nowIso } from "@/lib/db";
import type { AppSettings } from "@/lib/types";
import { cloudConfigured,supabase } from "@/lib/supabase";
import { restoreSnapshot,syncSnapshot } from "@/lib/sync";

export function Settings(){
 const [s,setS]=useState<AppSettings|null>(null);const [message,setMessage]=useState("");const [busy,setBusy]=useState(false);const [email,setEmail]=useState("");
 useEffect(()=>{db.settings.get("main").then(x=>setS(x??null));},[]);
 if(!s)return <div className="panel p-6">Memuat pengaturan...</div>;
 async function save(e:React.FormEvent){e.preventDefault();if(!s)return;await db.settings.put({...s,updatedAt:nowIso()});setMessage("Pengaturan tersimpan di perangkat.");}
 async function exportData(){const data={exportedAt:nowIso(),transactions:await db.transactions.toArray(),leads:await db.leads.toArray(),propertyLeads:await db.propertyLeads.toArray(),tasks:await db.tasks.toArray(),settings:await db.settings.toArray()};const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="kpr-freedom-backup.json";a.click();URL.revokeObjectURL(url);}
 async function importData(file?:File){if(!file)return;try{const data=JSON.parse(await file.text());if(!window.confirm("Impor backup akan mengganti data lokal. Lanjutkan?"))return;await db.transaction("rw",db.transactions,db.leads,db.propertyLeads,db.tasks,db.settings,async()=>{await db.transactions.clear();await db.leads.clear();await db.propertyLeads.clear();await db.tasks.clear();await db.settings.clear();await db.transactions.bulkPut(data.transactions??[]);await db.leads.bulkPut(data.leads??[]);await db.propertyLeads.bulkPut(data.propertyLeads??[]);await db.tasks.bulkPut(data.tasks??[]);await db.settings.bulkPut(data.settings??[]);});setMessage("Backup berhasil dipulihkan. Muat ulang aplikasi.");}catch{setMessage("File backup tidak valid.");}}
 async function login(){if(!supabase)return;setBusy(true);const {error}=await supabase.auth.signInWithOtp({email});setMessage(error?.message??"Tautan login dikirim ke email.");setBusy(false);}
 async function sync(){setBusy(true);try{const when=await syncSnapshot();setMessage("Backup cloud berhasil: "+new Date(when).toLocaleString("id-ID"));}catch(e){setMessage(e instanceof Error?e.message:"Sinkronisasi gagal.");}finally{setBusy(false);}}
 async function restore(){setBusy(true);try{const ok=await restoreSnapshot();setMessage(ok?"Data cloud berhasil dipulihkan.":"Pemulihan dibatalkan.");}catch(e){setMessage(e instanceof Error?e.message:"Restore gagal.");}finally{setBusy(false);}}
 return <div className="space-y-5"><div><p className="text-sm muted">Preferensi dan perlindungan data</p><h1 className="text-2xl font-extrabold">Pengaturan</h1></div>
 <form onSubmit={save} className="panel grid gap-3 p-4 sm:grid-cols-2"><h2 className="font-bold sm:col-span-2">Parameter target KPR</h2>
 {([["target","Target dana (Rp)"],["months","Durasi (bulan)"],["salary","Penghasilan bersih (Rp)"],["household","Pengeluaran rumah tangga (Rp)"],["installment","Angsuran KPR (Rp)"],["freelanceTarget","Target freelance bersih/bulan (Rp)"],["landTarget","Target kontribusi tanah (Rp)"]] as const).map(([key,label])=><div key={key}><label className="label">{label}</label><input className="field" type="number" min="0" value={s[key]} onChange={e=>setS({...s,[key]:Number(e.target.value)})}/></div>)}
 <div><label className="label">Tanggal mulai target</label><input className="field" type="date" value={s.startDate} onChange={e=>setS({...s,startDate:e.target.value})}/></div>
 <div className="sm:col-span-2"><button className="btn">Simpan pengaturan</button></div></form>
 <section className="panel space-y-3 p-4"><h2 className="font-bold">Backup lokal</h2><p className="text-sm muted">Ekspor seluruh data ke file JSON. Simpan file di tempat aman secara berkala.</p><div className="flex flex-wrap gap-2"><button className="btn" onClick={exportData}>Download backup</button><label className="btn-secondary">Restore backup<input type="file" accept="application/json" className="hidden" onChange={e=>importData(e.target.files?.[0])}/></label></div></section>
 <section className="panel space-y-3 p-4"><div className="flex items-center justify-between"><h2 className="font-bold">Cloud Sync (opsional)</h2><span className={`rounded-full px-2 py-1 text-xs ${cloudConfigured?"bg-emerald-50 text-emerald-700":"bg-amber-50 text-amber-800"}`}>{cloudConfigured?"Terpasang":"Belum dikonfigurasi"}</span></div>
 <p className="text-sm muted">Isi URL dan anon key Supabase pada file .env.local, jalankan SQL schema, lalu login dengan email. Backup cloud menggunakan snapshot; restore hanya dilakukan atas konfirmasi Anda.</p>
 {cloudConfigured?<><div><label className="label">Email untuk login</label><input className="field" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="email@example.com"/></div><div className="flex flex-wrap gap-2"><button className="btn-secondary" disabled={busy||!email} onClick={login}>Kirim magic link</button><button className="btn" disabled={busy} onClick={sync}>Backup ke cloud</button><button className="btn-secondary" disabled={busy} onClick={restore}>Restore dari cloud</button></div></>:<p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">Aplikasi tetap berjalan penuh secara lokal tanpa Supabase.</p>}
 </section><p className="text-sm text-emerald-700">{message}</p>
 </div>;
}