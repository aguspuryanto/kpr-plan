import Dexie, { type Table } from "dexie";
import type { Transaction, Lead, PropertyLead, Task, AppSettings } from "./types";

class KprDatabase extends Dexie {
  transactions!: Table<Transaction, string>;
  leads!: Table<Lead, string>;
  propertyLeads!: Table<PropertyLead, string>;
  tasks!: Table<Task, string>;
  settings!: Table<AppSettings, string>;
  constructor() {
    super("kpr-freedom-8");
    this.version(1).stores({
      transactions: "id, type, category, date, updatedAt, syncedAt",
      leads: "id, status, createdAt, updatedAt",
      propertyLeads: "id, status, nextFollowUp, updatedAt",
      tasks: "id, dueDate, done, updatedAt",
      settings: "id, updatedAt"
    });
  }
}
export const db = new KprDatabase();
export const uid = () => crypto.randomUUID();
export const nowIso = () => new Date().toISOString();

export async function ensureDefaults() {
  const existing = await db.settings.get("main");
  if (!existing) {
    await db.settings.put({
      id: "main", target: 51824000, months: 8, salary: 8500000,
      household: 2800000, installment: 3239000, freelanceTarget: 1500000,
      landTarget: 20136000, startDate: new Date().toISOString().slice(0, 10),
      cloudEnabled: false, updatedAt: nowIso()
    });
  }
  const count = await db.tasks.count();
  if (!count) {
    const defaults = [
      "Hubungi 20 calon pelanggan programmer",
      "Kirim minimal 5 penawaran jasa",
      "Follow-up calon pembeli tanah",
      "Publikasikan konten portofolio EzyTekno",
      "Evaluasi pemasukan dan dana KPR"
    ];
    await db.tasks.bulkAdd(defaults.map(title => ({
      id: uid(), title, dueDate: new Date().toISOString().slice(0, 10),
      done: false, createdAt: nowIso(), updatedAt: nowIso()
    })));
  }
}