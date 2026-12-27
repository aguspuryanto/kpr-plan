import { db } from "./db";
import { supabase } from "./supabase";

/**
 * Starter sync: one private row per authenticated user/table.
 * Enable RLS and apply supabase/schema.sql before using cloud backup.
 * This initial implementation is deliberately manual and conservative:
 * it uploads a snapshot and downloads it only on explicit user action.
 * It does not silently overwrite local data.
 */
export async function syncSnapshot() {
  if (!supabase) throw new Error("Supabase belum dikonfigurasi. Isi environment variables.");
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Silakan login ke Supabase terlebih dahulu.");
  const snapshot = {
    transactions: await db.transactions.toArray(),
    leads: await db.leads.toArray(),
    propertyLeads: await db.propertyLeads.toArray(),
    tasks: await db.tasks.toArray(),
    settings: await db.settings.toArray()
  };
  const { error } = await supabase.from("user_backups").upsert({
    user_id: auth.user.id, payload: snapshot, updated_at: new Date().toISOString()
  }, { onConflict: "user_id" });
  if (error) throw error;
  return new Date().toISOString();
}
export async function restoreSnapshot() {
  if (!supabase) throw new Error("Supabase belum dikonfigurasi.");
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("Silakan login terlebih dahulu.");
  const { data, error } = await supabase.from("user_backups").select("payload").eq("user_id", auth.user.id).single();
  if (error) throw error;
  const ok = window.confirm("Restore akan mengganti data lokal dengan backup cloud. Lanjutkan?");
  if (!ok) return false;
  const p = data.payload as {
    transactions: unknown[]; leads: unknown[]; propertyLeads: unknown[]; tasks: unknown[]; settings: unknown[];
  };
  await db.transaction("rw", db.transactions, db.leads, db.propertyLeads, db.tasks, db.settings, async () => {
    await Promise.all([db.transactions.clear(), db.leads.clear(), db.propertyLeads.clear(), db.tasks.clear(), db.settings.clear()]);
    await Promise.all([
      db.transactions.bulkPut(p.transactions as never[]), db.leads.bulkPut(p.leads as never[]),
      db.propertyLeads.bulkPut(p.propertyLeads as never[]), db.tasks.bulkPut(p.tasks as never[]),
      db.settings.bulkPut(p.settings as never[])
    ]);
  });
  return true;
}