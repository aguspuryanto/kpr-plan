export type TxType = "income" | "expense" | "saving";
export type TxCategory = "salary" | "freelance" | "property_commission" | "land_sale" | "household" | "kpr" | "other";
export interface Transaction {
  id: string; type: TxType; category: TxCategory; amount: number; date: string;
  note: string; createdAt: string; updatedAt: string; deletedAt?: string; syncedAt?: string;
}
export interface Lead {
  id: string; name: string; contact: string; service: string; value: number;
  status: "prospect" | "offered" | "negotiation" | "won" | "lost";
  notes: string; createdAt: string; updatedAt: string;
}
export interface PropertyLead {
  id: string; property: string; buyer: string; contact: string; offer: number;
  status: "new" | "contacted" | "survey" | "negotiation" | "closing" | "sold" | "lost";
  nextFollowUp: string; notes: string; createdAt: string; updatedAt: string;
}
export interface Task {
  id: string; title: string; dueDate: string; done: boolean; createdAt: string; updatedAt: string;
}
export interface AppSettings {
  id: "main"; target: number; months: number; salary: number; household: number;
  installment: number; freelanceTarget: number; landTarget: number; startDate: string;
  cloudEnabled: boolean; updatedAt: string;
}
