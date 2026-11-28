"use client";

import Link from "next/link";
import { useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { UserCircle, UserRound, GraduationCap, Heart, Contact, Settings, LogOut } from "lucide-react";

const accountLinks = [
  { label: "My Profile", href: "/account", icon: UserRound },
  { label: "My Orders", href: "/orders", icon: GraduationCap },
  { label: "My Wishlist", href: "/wishlist", icon: Heart },
  { label: "Addresses", href: "/addresses", icon: Contact },
  { label: "Settings", href: "/account", icon: Settings },
];

export function AuthNav() {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function handleLogout() {
    setBusy(true);
    try {
      await signOut({ redirect: false });
      setOpen(false);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (status === "loading") return <span className="h-9 w-9 animate-pulse rounded-full bg-muted" aria-label="Checking account session" />;

  if (status !== "authenticated") {
    return <Link href="/login" aria-label="Sign in" className="flex size-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors hover:text-[#16a34a]"><UserCircle className="size-6" /></Link>;
  }

  const email = session.user?.email ?? "";
  const displayName = session.user?.name && session.user.name !== email ? session.user.name : "My Account";

  return (
    <div className="relative">
      <button type="button" aria-label="Account menu" aria-expanded={open} onClick={() => setOpen((value) => !value)} className="flex size-10 items-center justify-center rounded-full bg-green-50 text-[#16a34a] transition-colors hover:bg-green-100">
        <UserCircle className="size-6" />
      </button>
      {open && (
        <>
          <button aria-label="Close account menu" className="fixed inset-0 z-40 cursor-default" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-[338px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-100 bg-white text-left shadow-[0_12px_35px_rgba(15,23,42,0.14)]">
            <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-green-100 text-[#16a34a]"><UserCircle className="size-6" /></span>
              <span className="min-w-0"><strong className="block truncate text-sm font-semibold text-slate-800">{displayName || "My Account"}</strong><span className="mt-0.5 block truncate text-xs text-slate-400">{email}</span></span>
            </div>
            <nav aria-label="Account" className="py-2">
              {accountLinks.map(({ label, href, icon: Icon }) => (
                <Link key={label} href={href} onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-3.5 text-sm text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#16a34a]"><Icon className="size-[17px] text-slate-400" />{label}</Link>
              ))}
            </nav>
            <div className="border-t border-slate-100 py-2">
              <button type="button" onClick={handleLogout} disabled={busy} className="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-500 transition-colors hover:bg-red-50 disabled:opacity-60"><LogOut className="size-[17px]" />{busy ? "Signing out…" : "Sign Out"}</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
