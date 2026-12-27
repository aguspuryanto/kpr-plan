import type { Transaction, AppSettings } from "./types";
export const rupiah = (value: number) => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0
}).format(Number.isFinite(value) ? value : 0);

export function calculateFinance(transactions: Transaction[], settings: AppSettings) {
  const active = transactions.filter(t => !t.deletedAt);
  const saved = active.filter(t => t.type === "saving").reduce((s, t) => s + t.amount, 0);
  const income = active.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expense = active.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const gap = Math.max(0, settings.target - saved);
  const progress = settings.target > 0 ? Math.min(100, saved / settings.target * 100) : 0;
  return { saved, income, expense, gap, progress };
}
export function monthKey(date: string) { return date.slice(0, 7); }