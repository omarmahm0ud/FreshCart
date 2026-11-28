"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { addressSchema, type AddressFormValues } from "@/lib/address.schema";
import { MapPin, Plus, Trash2 } from "lucide-react";
import { AccountAreaLayout } from "@/components/commerce/account-area-layout";

type Address = { id: string; name?: string; details?: string; phone?: string; city?: string };
type Notice = { type: "error" | "success"; text: string } | null;

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : null;
}
function parseAddresses(payload: unknown): Address[] | null {
  const root = record(payload);
  if (!root) return null;
  const data = root.data;
  const nested = record(data);
  const rows = Array.isArray(data) ? data : Array.isArray(nested?.addresses) ? nested.addresses : Array.isArray(root.addresses) ? root.addresses : null;
  if (!rows) return null;
  const parsed: Address[] = [];
  for (const item of rows) {
    const row = record(item);
    if (!row) continue;
    const id = row._id ?? row.id;
    if (typeof id !== "string") continue;
    parsed.push({ id, name: typeof row.name === "string" ? row.name : undefined, details: typeof row.details === "string" ? row.details : undefined, phone: typeof row.phone === "string" ? row.phone : undefined, city: typeof row.city === "string" ? row.city : undefined });
  }
  return parsed;
}

export function AddressesView() {
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<Notice>(null);
  const [showForm, setShowForm] = useState(false);
  const addressForm = useForm<AddressFormValues>({ mode: "all", resolver: zodResolver(addressSchema), defaultValues: { name: "", city: "", details: "", phone: "" } });

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/commerce/addresses", { cache: "no-store" });
      const payload: unknown = await response.json().catch(() => null);
      if (response.status === 401) { router.replace("/login"); return; }
      if (!response.ok) throw new Error(record(payload)?.message as string || "We couldn’t load your addresses.");
      const result = parseAddresses(payload);
      if (!result) throw new Error("The addresses response format is not recognized yet.");
      setAddresses(result);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "We couldn’t load your addresses."); }
    finally { setLoading(false); }
  }, [router]);
  // This effect starts an async request; state updates occur as the request resolves.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);

  async function addAddress(values: AddressFormValues) {
    setSaving(true); setNotice(null);
    const body = { name: values.name, details: values.details, phone: values.phone, city: values.city };
    try {
      const response = await fetch("/api/commerce/addresses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const payload: unknown = await response.json().catch(() => null);
      if (response.status === 401) { router.replace("/login"); return; }
      if (!response.ok) throw new Error((record(payload)?.message as string) || "We couldn’t save this address.");
      setNotice({ type: "success", text: "Address added successfully." }); setShowForm(false); addressForm.reset(); await load();
    } catch (reason) { setNotice({ type: "error", text: reason instanceof Error ? reason.message : "We couldn’t save this address." }); }
    finally { setSaving(false); }
  }

  async function removeAddress(id: string) {
    if (!window.confirm("Delete this saved address?")) return;
    setDeleting(id); setNotice(null);
    try {
      const response = await fetch(`/api/commerce/addresses/${id}`, { method: "DELETE" });
      const payload: unknown = await response.json().catch(() => null);
      if (response.status === 401) { router.replace("/login"); return; }
      if (!response.ok) throw new Error((record(payload)?.message as string) || "We couldn’t delete this address.");
      setAddresses((current) => current?.filter((item) => item.id !== id) ?? []);
      setNotice({ type: "success", text: "Address deleted." });
    } catch (reason) { setNotice({ type: "error", text: reason instanceof Error ? reason.message : "We couldn’t delete this address." }); }
    finally { setDeleting(null); }
  }

  const fieldClass = "mt-2 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15";
  return <AccountAreaLayout activePage="addresses">
      <section>
        <div className="flex flex-wrap items-end justify-between gap-4"><div><h2 className="text-xl font-semibold">My Addresses</h2><p className="mt-1 text-sm text-muted-foreground">Manage your saved delivery addresses</p></div><button type="button" onClick={() => { setShowForm((value) => !value); setNotice(null); }} className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><Plus className="size-4" />Add Address</button></div>
        {notice && <p role="status" className={`mt-5 rounded-lg border p-3 text-sm ${notice.type === "success" ? "border-green-200 bg-green-50 text-green-800" : "border-red-200 bg-red-50 text-red-700"}`}>{notice.text}</p>}
        {showForm && <form onSubmit={addressForm.handleSubmit(addAddress)} className="mt-6 rounded-xl border border-border p-5 sm:p-6"><h3 className="font-semibold">Add a new address</h3><div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">Address name<input {...addressForm.register("name")} placeholder="Home, Work..." className={fieldClass} />{addressForm.formState.errors.name?.message && <span className="mt-1 block text-xs text-red-600">{addressForm.formState.errors.name.message}</span>}</label>
          <label className="text-sm font-medium">City<input {...addressForm.register("city")} placeholder="Your city" className={fieldClass} />{addressForm.formState.errors.city?.message && <span className="mt-1 block text-xs text-red-600">{addressForm.formState.errors.city.message}</span>}</label>
          <label className="text-sm font-medium sm:col-span-2">Street address / Details<textarea {...addressForm.register("details")} rows={3} placeholder="Building, street, floor, apartment..." className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15" />{addressForm.formState.errors.details?.message && <span className="mt-1 block text-xs text-red-600">{addressForm.formState.errors.details.message}</span>}</label>
          <label className="text-sm font-medium sm:col-span-2">Phone number<input {...addressForm.register("phone")} type="tel" placeholder="01xxxxxxxxx" className={fieldClass} />{addressForm.formState.errors.phone?.message && <span className="mt-1 block text-xs text-red-600">{addressForm.formState.errors.phone.message}</span>}</label>
        </div><div className="mt-5 flex flex-wrap gap-3"><button disabled={saving} className="h-10 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:opacity-50">{saving ? "Saving..." : "Save Address"}</button><button type="button" onClick={() => { setShowForm(false); addressForm.reset(); }} className="h-10 rounded-lg border border-border px-5 text-sm font-semibold">Cancel</button></div></form>}
        {error && <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}<button type="button" onClick={() => void load()} className="ml-3 font-semibold underline">Try again</button></div>}
        {loading ? <div className="mt-6 space-y-3"><div className="h-28 animate-pulse rounded-xl bg-muted" /><div className="h-28 animate-pulse rounded-xl bg-muted" /></div> : addresses?.length ? <div className="mt-6 grid gap-4 sm:grid-cols-2">{addresses.map((address) => <article key={address.id} className="rounded-xl border border-border p-5"><div className="flex items-start justify-between gap-3"><div className="flex items-center gap-2"><span className="rounded-lg bg-primary/10 p-2 text-primary"><MapPin className="size-5" /></span><h3 className="font-semibold">{address.name || "Saved address"}</h3></div><button type="button" onClick={() => void removeAddress(address.id)} disabled={deleting === address.id} aria-label="Delete address" className="rounded-lg p-2 text-muted-foreground hover:bg-red-50 hover:text-red-600 disabled:opacity-50"><Trash2 className="size-4" /></button></div><p className="mt-4 text-sm text-muted-foreground">{address.details || "Address details unavailable"}</p><p className="mt-2 text-sm font-medium">{address.city || "City unavailable"}</p><p className="mt-1 text-sm text-muted-foreground">{address.phone || "Phone unavailable"}</p>{deleting === address.id && <p className="mt-2 text-xs text-muted-foreground">Deleting...</p>}</article>)}</div> : !error && <div className="mt-6 rounded-xl border border-dashed border-border px-6 py-14 text-center"><MapPin className="mx-auto size-10 text-muted-foreground" /><h3 className="mt-4 font-semibold">No saved addresses</h3><p className="mt-2 text-sm text-muted-foreground">Add an address to make your next checkout easier.</p><button type="button" onClick={() => setShowForm(true)} className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground"><Plus className="size-4" />Add Address</button></div>}
      </section>
    </AccountAreaLayout>;
}
