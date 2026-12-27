"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Activity, BriefcaseBusiness, ChartNoAxesCombined, Cloud, House, LayoutDashboard, ListChecks, Settings2, Wallet } from "lucide-react";
import { ensureDefaults } from "@/lib/db";

const nav = [
  ["/", "Dashboard", LayoutDashboard],
  ["/transactions", "Keuangan", Wallet],
  ["/targets", "Target", ChartNoAxesCombined],
  ["/freelance", "Freelance", BriefcaseBusiness],
  ["/properties", "Properti", House],
  ["/activities", "Aktivitas", ListChecks],
  ["/settings", "Pengaturan", Settings2]
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [ready, setReady] = useState(false);
  const [online, setOnline] = useState(true);
  useEffect(() => {
    ensureDefaults().finally(() => setReady(true));
    setOnline(navigator.onLine);
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener("online", on); window.addEventListener("offline", off);
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(console.error);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);
  return <div className="shell">
    <header className="sticky top-0 z-20 border-b border-emerald-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight text-emerald-800">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-700 text-white">K8</span>
          <span>KPR Freedom <span className="text-emerald-600">8</span></span>
        </Link>
        <span className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${online ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
          <Cloud size={14}/>{online ? "Mode lokal · Online" : "Offline"}
        </span>
      </div>
    </header>
    <div className="mx-auto grid max-w-7xl gap-5 px-3 py-5 md:grid-cols-[220px_1fr] md:px-5">
      <aside className="hidden md:block">
        <div className="panel sticky top-20 p-3">
          <p className="px-3 pb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Workspace</p>
          {nav.map(([href, label, Icon]) => <Link key={href} href={href} className={`navlink ${path === href ? "active" : ""}`}><Icon size={17}/>{label}</Link>)}
          <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-800">
            <Activity size={16} className="mb-1"/> Data disimpan di perangkat. Backup cloud dapat diaktifkan di Pengaturan.
          </div>
        </div>
      </aside>
      <main className="min-w-0">{ready ? children : <div className="panel p-8 text-center muted">Menyiapkan database lokal...</div>}</main>
    </div>
    <nav className="fixed bottom-0 z-30 grid w-full grid-cols-5 border-t border-emerald-100 bg-white px-1 py-2 md:hidden">
      {nav.filter((_, i) => [0,1,3,4,6].includes(i)).map(([href,label,Icon]) =>
        <Link key={href} href={href} className={`flex flex-col items-center gap-1 text-[10px] ${path === href ? "font-bold text-emerald-700" : "text-slate-500"}`}><Icon size={19}/>{label}</Link>
      )}
    </nav>
    <div className="h-16 md:hidden"/>
  </div>;
}