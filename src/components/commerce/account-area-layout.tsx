import Link from "next/link";
import type { ReactNode } from "react";
import { MapPin, Settings, UserRound } from "lucide-react";

export function AccountAreaLayout({
  activePage,
  children,
}: {
  activePage: "addresses" | "settings";
  children: ReactNode;
}) {
  const navLink = "flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors";
  const inactive = "font-medium text-slate-600 hover:bg-slate-50 hover:text-primary";
  const active = "bg-green-50 font-semibold text-primary";

  return (
    <main className="min-h-[55vh] bg-slate-50">
      <section className="bg-gradient-to-r from-[#16b957] to-[#27cf70] text-white">
        <div className="mx-auto max-w-[1400px] px-4 py-7 sm:px-6 lg:py-9">
          <p className="text-xs text-white/80">
            <Link href="/" className="hover:text-white">Home</Link>
            <span className="mx-2">/</span>My Account
          </p>
          <div className="mt-4 flex items-center gap-4">
            <span className="flex size-12 items-center justify-center rounded-xl bg-white/20 shadow-sm">
              <UserRound className="size-7" />
            </span>
            <div>
              <h1 className="text-2xl font-bold">My Account</h1>
              <p className="mt-1 text-sm text-white/85">Manage your addresses and account settings</p>
            </div>
          </div>
        </div>
      </section>
      <div className="mx-auto grid max-w-[1400px] gap-5 px-4 py-6 sm:px-6 md:grid-cols-[220px_minmax(0,1fr)] lg:gap-6 lg:py-8">
        <aside className="h-fit overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
          <div className="px-3 py-2.5 text-sm font-semibold text-slate-800">My Account</div>
          <Link href="/addresses" aria-current={activePage === "addresses" ? "page" : undefined} className={`${navLink} ${activePage === "addresses" ? active : inactive}`}>
            <MapPin className="size-4 text-slate-400" />My Addresses<span className="ml-auto text-slate-400">›</span>
          </Link>
          <Link href="/account" aria-current={activePage === "settings" ? "page" : undefined} className={`${navLink} ${activePage === "settings" ? active : inactive}`}>
            <Settings className="size-4" />Settings<span className="ml-auto">›</span>
          </Link>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </main>
  );
}
