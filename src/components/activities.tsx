"use client";
import { useEffect,useState } from "react";
import { db,nowIso,uid } from "@/lib/db";
import type { Task } from "@/lib/types";
export function Activities(){
 const [items,setItems]=useState<Task[]>([]);const [title,setTitle]=useState("");
 const load=()=>db.tasks.toArray().then(setItems);useEffect(()=>{load();},[]);
 async function add(e:React.FormEvent){e.preventDefault();const now=nowIso();await db.tasks.add({id:uid(),title,dueDate:new Date().toISOString().slice(0,10),done:false,createdAt:now,updatedAt:now});setTitle("");await load();}
 async function toggle(t:Task){await db.tasks.update(t.id,{done:!t.done,updatedAt:nowIso()});await load();}
 return <div className="space-y-5"><div><p className="text-sm muted">Konsistensi eksekusi</p><h1 className="text-2xl font-extrabold">Aktivitas Harian</h1></div>
 <form onSubmit={add} className="panel flex gap-2 p-4"><input className="field" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Tambah aktivitas..." required/><button className="btn">Tambah</button></form>
 <div className="panel p-4"><div className="mb-3 flex justify-between"><h2 className="font-bold">Checklist</h2><span className="text-xs muted">{items.filter(x=>x.done).length}/{items.length} selesai</span></div>{items.map(t=><label key={t.id} className="flex items-center gap-3 border-b py-3 last:border-0"><input type="checkbox" checked={t.done} onChange={()=>toggle(t)} className="h-5 w-5 accent-emerald-700"/><span className={`text-sm ${t.done?"text-slate-400 line-through":""}`}>{t.title}</span></label>)}</div></div>;
}