"use client";

import Link from "next/link";
import { Gift, Truck, Mail, Phone, User, UserPlus, LogOut } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export function TopBar() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const email = session?.user?.email ?? "";
  const displayName = session?.user?.name && session.user.name !== email
    ? session.user.name
    : "My Account";

  async function handleLogout() {
    await signOut({ redirect: false });
    router.refresh();
  }

  return (
    <div className="h-[34px] border-b border-slate-100 bg-white text-[11px] text-slate-600">
      <div className="mx-auto flex h-full max-w-[1620px] items-center justify-between px-4 xl:px-6">
        <div className="flex items-center gap-7">
          <span className="inline-flex items-center gap-2"><Truck className="size-3.5 text-[#16a34a]" />Free Shipping on Orders 500 EGP</span>
          <span className="hidden items-center gap-2 sm:inline-flex"><Gift className="size-3.5 text-[#16a34a]" />New Arrivals Daily</span>
        </div>
        <div className="flex items-center gap-3 sm:gap-5">
          <a href="tel:+18001234567" className="hidden items-center gap-1.5 hover:text-[#16a34a] md:inline-flex"><Phone className="size-3" />+1 (800) 123-4567</a>
          <a href="mailto:support@freshcart.com" className="hidden items-center gap-1.5 hover:text-[#16a34a] sm:inline-flex"><Mail className="size-3" />support@freshcart.com</a>
          <span className="hidden h-4 w-px bg-slate-200 sm:block" />
          {status === "authenticated" ? (
            <>
              <Link href="/account" className="hidden items-center gap-1.5 hover:text-[#16a34a] sm:inline-flex"><User className="size-3.5" />{displayName}</Link>
              <button type="button" onClick={handleLogout} className="inline-flex items-center gap-1.5 hover:text-[#16a34a]"><LogOut className="size-3.5" />Sign Out</button>
            </>
          ) : status === "loading" ? (
            <span className="h-3 w-20 animate-pulse rounded bg-slate-100" />
          ) : (
            <>
              <Link href="/login" className="inline-flex items-center gap-1.5 hover:text-[#16a34a]"><User className="size-3" />Sign In</Link>
              <Link href="/register" className="inline-flex items-center gap-1.5 hover:text-[#16a34a]"><UserPlus className="size-3" />Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
