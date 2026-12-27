"use client";
import { useEffect, useState } from "react";
import { db, nowIso, uid } from "@/lib/db";
import type { Lead } from "@/lib/types";
import { rupiah } from "@/lib/finance";
export function Leads(){
 const [items,setItems]=useState<Lead[]>([]);const [name,setName]=useState("");const [contact,setContact]=useState("");const [service,setService]=useState("Website UMKM");const [value,setValue]=useState("1000000");const [status,setStatus]=useState<Lead["status"]>("prospect");
 const load=()=>db.leads.toArray().then(setItems);useEffect(()=>{load();},[]);
 async function add(e:React.FormEvent){e.preventDefault();const now=nowIso();await db.leads.add({id:uid(),name,contact,service,value:Number(value),status,notes:"",createdAt:now,updatedAt:now});setName("");setContact("");await load();}
 async function update(id:string,s:Lead["status"]){await db.leads.update(id,{status:s,updatedAt:nowIso()});await load();}
 return <div className="space-y-5"><div><p className="text-sm muted">Pipeline pelanggan EzyTekno</p><h1 className="text-2xl font-extrabold">Freelance Tracker</h1></div>
 <form onSubmit={add} className="panel grid gap-3 p-4 sm:grid-cols-2"><div><label className="label">Nama calon klien</label><input className="field" value={name} onChange={e=>setName(e.target.value)} required/></div><div><label className="label">WhatsApp / kontak</label><input className="field" value={contact} onChange={e=>setContact(e.target.value)}/></div><div><label className="label">Layanan</label><input className="field" value={service} onChange={e=>setService(e.target.value)}/></div><div><label className="label">Estimasi nilai (Rp)</label><input className="field" type="number" value={value} onChange={e=>setValue(e.target.value)}/></div><div className="sm:col-span-2"><button className="btn">Tambah prospek</button></div></form>
 <div className="panel p-4"><h2 className="mb-3 font-bold">Daftar prospek</h2>{items.length===0?<p className="text-sm muted">Belum ada prospek.</p>:items.map(x=><div key={x.id} className="flex flex-wrap items-center justify-between gap-3 border-b py-3 last:border-0"><div><p className="font-semibold">{x.name}</p><p className="text-xs muted">{x.service} · {x.contact} · {rupiah(x.value)}</p></div><select className="field max-w-40" value={x.status} onChange={e=>update(x.id,e.target.value as Lead["status"])}><option value="prospect">Prospek</option><option value="offered">Penawaran</option><option value="negotiation">Negosiasi</option><option value="won">Menang</option><option value="lost">Kalah</option></select></div>)}</div></div>;
}