import Image from "next/image";
import Link from "next/link";
import { Search, Headset, ChevronDown } from "lucide-react";
import { TopBar } from "@/components/layout/top-bar";
import { AuthNav } from "@/components/auth/auth-nav";
import { HeaderCommerceActions } from "@/components/layout/header-commerce-actions";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/products" },
  { label: "Categories", href: "/categories", dropdown: true },
  { label: "Brands", href: "/brands" },
];

export function SiteHeader() {
  return (
    <>
      <TopBar />
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="mx-auto flex min-h-[58px] max-w-[1620px] items-center gap-5 px-4 py-2 xl:gap-7 xl:px-6">
          <Link href="/" aria-label="FreshCart home" className="flex w-[142px] shrink-0 items-center">
            <Image src="/images/freshcart-logo.png" alt="FreshCart" width={150} height={38} priority className="h-auto w-full object-contain" />
          </Link>

          <form action="/search" className="relative hidden min-w-[180px] flex-1 md:block">
            <label htmlFor="site-search" className="sr-only">Search products, brands and more</label>
            <input id="site-search" name="keyword" type="search" placeholder="Search for products, brands and more..." className="h-[42px] w-full rounded-full border border-slate-200 bg-white pl-4 pr-12 text-xs text-slate-700 outline-none transition focus:border-[#16a34a] focus:ring-2 focus:ring-green-100" />
            <button aria-label="Search" type="submit" className="absolute right-0 top-0 flex size-[42px] items-center justify-center rounded-full bg-[#16a34a] text-white transition hover:bg-green-700"><Search className="size-[17px]" /></button>
          </form>

          <nav aria-label="Main navigation" className="ml-auto hidden shrink-0 items-center gap-5 text-[13px] font-medium text-slate-700 lg:flex xl:gap-6">
            {navigation.map((item) => <Link key={item.href} href={item.href} className="inline-flex items-center gap-1 whitespace-nowrap transition-colors hover:text-[#16a34a]">{item.label}{item.dropdown && <ChevronDown className="size-3.5" />}</Link>)}
          </nav>

          <Link href="/support" className="hidden shrink-0 items-center gap-2 border-l border-slate-200 pl-4 text-[10px] leading-tight text-slate-500 transition hover:text-[#16a34a] xl:flex"><span className="flex size-8 items-center justify-center rounded-full bg-green-50 text-[#16a34a]"><Headset className="size-4" /></span><span>Support<br/><strong className="font-semibold text-slate-700">24/7 Help</strong></span></Link>
          <HeaderCommerceActions />
          <div className="shrink-0"><AuthNav /></div>
        </div>
        <div className="px-4 pb-3 md:hidden">
          <form action="/search" className="relative">
            <input name="keyword" type="search" placeholder="Search for products, brands and more..." className="h-10 w-full rounded-full border border-slate-200 pl-4 pr-11 text-xs outline-none focus:border-[#16a34a]" />
            <button aria-label="Search" className="absolute right-0 top-0 flex size-10 items-center justify-center rounded-full bg-[#16a34a] text-white"><Search className="size-4" /></button>
          </form>
          <nav className="mt-3 flex items-center justify-between gap-3 overflow-x-auto text-xs font-medium text-slate-700">{navigation.map((item)=><Link key={item.href} href={item.href} className="whitespace-nowrap">{item.label}</Link>)}<Link href="/cart">Cart</Link></nav>
        </div>
      </header>
    </>
  );
}
