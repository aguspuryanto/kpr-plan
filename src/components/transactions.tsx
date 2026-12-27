"use client";
import { useEffect, useState } from "react";
import { db, nowIso, uid } from "@/lib/db";
import type { Transaction, TxCategory, TxType } from "@/lib/types";
import { rupiah } from "@/lib/finance";

const categories: {value:TxCategory;label:string}[] = [
  {value:"salary",label:"Gaji"},{value:"freelance",label:"Freelance"},{value:"property_commission",label:"Komisi properti"},
  {value:"land_sale",label:"Penjualan tanah"},{value:"household",label:"Rumah tangga"},{value:"kpr",label:"Angsuran KPR"},{value:"other",label:"Lainnya"}
];
export function Transactions() {
  const [items,setItems] = useState<Transaction[]>([]);
  const [type,setType] = useState<TxType>("saving");
  const [category,setCategory] = useState<TxCategory>("salary");
  const [amount,setAmount] = useState("");
  const [date,setDate] = useState(new Date().toISOString().slice(0,10));
  const [note,setNote] = useState("");
  const [message,setMessage] = useState("");
  const load = async()=>setItems((await db.transactions.toArray()).filter(x=>!x.deletedAt).sort((a,b)=>b.date.localeCompare(a.date)));
  useEffect(()=>{load();},[]);
  async function add(e:React.FormEvent) {
    e.preventDefault(); const value=Number(amount);
    if(!value || value<1) return setMessage("Masukkan nominal yang valid.");
    const now=nowIso();
    await db.transactions.add({id:uid(),type,category,amount:value,date,note,createdAt:now,updatedAt:now});
    setAmount("");setNote("");setMessage("Transaksi tersimpan di perangkat.");await load();
  }
  async function remove(id:string){await db.transactions.update(id,{deletedAt:nowIso(),updatedAt:nowIso()});await load();}
  return <div className="space-y-5">
    <div><p className="text-sm muted">Pencatatan arus dana</p><h1 className="text-2xl font-extrabold">Keuangan</h1></div>
    <form onSubmit={add} className="panel grid gap-3 p-4 sm:grid-cols-2">
      <div><label className="label">Jenis pencatatan</label><select className="field" value={type} onChange={e=>setType(e.target.value as TxType)}><option value="saving">Tabungan KPR</option><option value="income">Pemasukan</option><option value="expense">Pengeluaran</option></select></div>
      <div><label className="label">Kategori</label><select className="field" value={category} onChange={e=>setCategory(e.target.value as TxCategory)}>{categories.map(c=><option key={c.value} value={c.value}>{c.label}</option>)}</select></div>
      <div><label className="label">Nominal (Rp)</label><input className="field" type="number" min="1" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="Contoh: 1500000" required/></div>
      <div><label className="label">Tanggal</label><input className="field" type="date" value={date} onChange={e=>setDate(e.target.value)} required/></div>
      <div className="sm:col-span-2"><label className="label">Catatan</label><input className="field" value={note} onChange={e=>setNote(e.target.value)} placeholder="Keterangan transaksi"/></div>
      <div className="sm:col-span-2 flex flex-wrap items-center gap-3"><button className="btn" type="submit">Simpan transaksi</button><span className="text-xs muted">{message}</span></div>
    </form>
    <section className="panel p-4"><h2 className="mb-3 font-bold">Riwayat transaksi</h2>
      {items.length===0?<p className="text-sm muted">Belum ada transaksi. Catat tabungan KPR agar progres dashboard bertambah.</p>:
      <div className="space-y-2">{items.map(t=><div key={t.id} className="flex items-center justify-between gap-3 border-b border-slate-100 py-3 last:border-0">
        <div className="min-w-0"><p className="truncate text-sm font-semibold">{categories.find(c=>c.value===t.category)?.label} · {t.note||t.type}</p><p className="text-xs muted">{t.date} · {t.type==="saving"?"Tabungan KPR":t.type==="income"?"Pemasukan":"Pengeluaran"}</p></div>
        <div className="text-right"><p className="text-sm font-bold">{rupiah(t.amount)}</p><button className="text-xs text-rose-600" onClick={()=>remove(t.id)}>Hapus</button></div>
      </div>)}</div>}
    </section>
  </div>;
}