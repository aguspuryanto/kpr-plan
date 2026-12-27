"use client";
import { useEffect, useMemo, useState } from "react";
import { liveQuery } from "dexie";
import { ArrowUpRight, CalendarDays, CircleDollarSign, House, Plus, Wallet } from "lucide-react";
import { db } from "@/lib/db";
import type { AppSettings, Transaction } from "@/lib/types";
import { calculateFinance, rupiah } from "@/lib/finance";
import Link from "next/link";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export function Dashboard() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  useEffect(() => {
    const sub = liveQuery(async () => ({
      settings: (await db.settings.get("main")) ?? null,
      transactions: await db.transactions.toArray(),
    })).subscribe(({ settings: nextSettings, transactions: nextTransactions }) => {
      setSettings(nextSettings);
      setTransactions(nextTransactions);
    });
    return () => sub.unsubscribe();
  }, []);
  const stats = useMemo(() => settings ? calculateFinance(transactions, settings) : null, [settings, transactions]);
  if (!settings || !stats) return <div className="panel p-8">Menyiapkan dashboard...</div>;
  const monthly = Array.from({ length: settings.months }, (_, i) => {
    const d = new Date(settings.startDate + "T00:00:00"); d.setMonth(d.getMonth() + i);
    const key = d.toISOString().slice(0,7);
    const amount = transactions.filter(t => t.type === "saving" && t.date.startsWith(key) && !t.deletedAt).reduce((s,t)=>s+t.amount,0);
    return { month: d.toLocaleDateString("id-ID",{month:"short"}), amount };
  });
  const remaining = Math.max(0, settings.months - Math.min(settings.months, Math.floor((Date.now()-new Date(settings.startDate).getTime())/(30.44*86400000))));
  const required = remaining > 0 ? stats.gap / remaining : stats.gap;
  const summaryCards: { label: string; value: string; Icon: React.ComponentType<{ size?: number; className?: string }> }[] = [
    { label: "Sisa target", value: rupiah(stats.gap), Icon: Wallet },
    { label: "Target per bulan", value: rupiah(settings.target / settings.months), Icon: CalendarDays },
    { label: "Target freelance", value: rupiah(settings.freelanceTarget), Icon: CircleDollarSign },
    { label: "Kontribusi tanah", value: rupiah(settings.landTarget), Icon: House }
  ];
  return <div className="space-y-5 pb-4">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="text-sm muted">Perjalanan menuju rumah bebas KPR</p><h1 className="text-2xl font-extrabold tracking-tight">Dashboard</h1></div>
      <Link href="/transactions" className="btn flex items-center gap-2"><Plus size={17}/> Catat transaksi</Link>
    </div>
    <section className="panel overflow-hidden bg-gradient-to-br from-emerald-800 to-teal-700 p-5 text-white">
      <div className="flex items-center justify-between gap-2"><span className="text-sm text-emerald-100">Dana pelunasan terkumpul</span><span className="rounded-full bg-white/15 px-3 py-1 text-xs">Target {settings.months} bulan</span></div>
      <div className="mt-3 text-3xl font-black tracking-tight">{rupiah(stats.saved)}</div>
      <p className="mt-1 text-sm text-emerald-100">dari {rupiah(settings.target)}</p>
      <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-emerald-300" style={{width:`${stats.progress}%`}}/></div>
      <div className="mt-2 flex justify-between text-xs text-emerald-100"><span>{stats.progress.toFixed(1)}% tercapai</span><span>{rupiah(stats.gap)} tersisa</span></div>
    </section>
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {summaryCards.map(({label,value,Icon}) => <div className="panel p-4" key={label}><Icon size={18} className="mb-3 text-emerald-700"/><p className="text-xs muted">{label}</p><p className="mt-1 text-base font-extrabold leading-tight">{value}</p></div>)}
    </section>
    <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
      <div className="panel p-4">
        <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Aktivitas dana per bulan</h2><span className="text-xs muted">Realisasi tabungan</span></div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%"><AreaChart data={monthly}><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#0f9b78" stopOpacity={.28}/><stop offset="95%" stopColor="#0f9b78" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="month"/><YAxis tickFormatter={v=>`${Math.round(v/1000000)}jt`}/><Tooltip formatter={(v)=>rupiah(Number(v))}/><Area type="monotone" dataKey="amount" stroke="#0f9b78" fill="url(#fill)"/></AreaChart></ResponsiveContainer>
        </div>
      </div>
      <div className="panel p-4">
        <h2 className="font-bold">Ringkasan strategi</h2>
        <div className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between"><span className="muted">Tabungan dari gaji</span><b>{rupiah(Math.max(0,settings.salary-settings.household-settings.installment))}</b></div>
          <div className="flex justify-between"><span className="muted">Freelance bersih/bulan</span><b>{rupiah(settings.freelanceTarget)}</b></div>
          <div className="flex justify-between"><span className="muted">Dana tanah</span><b>{rupiah(settings.landTarget)}</b></div>
          <div className="rounded-xl bg-amber-50 p-3 text-amber-900"><p className="text-xs font-bold">Kebutuhan rata-rata tersisa</p><p className="mt-1 text-lg font-extrabold">{rupiah(required)}</p><p className="text-xs">Berdasarkan sisa target dan estimasi bulan.</p></div>
        </div>
      </div>
    </section>
    <div className="flex flex-wrap gap-2"><Link className="btn-secondary flex items-center gap-2" href="/targets">Lihat target <ArrowUpRight size={15}/></Link><Link className="btn-secondary" href="/activities">Aktivitas hari ini</Link></div>
    <p className="text-xs muted">Catatan: saldo dihitung dari transaksi bertipe “Tabungan KPR”. Piutang, prospek, dan listing tanah tidak dihitung sebagai dana terkumpul.</p>
  </div>;
}