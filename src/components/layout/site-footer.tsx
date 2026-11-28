import Image from "next/image";
import Link from "next/link";
import { Truck, RotateCcw, ShieldCheck, Headset, Phone, Mail, MapPin, CreditCard } from "lucide-react";

const footerGroups = [
  { title: "Shop", links: [{ label: "All Products", href: "/products" }, { label: "Categories", href: "/categories" }, { label: "Brands", href: "/brands" }, { label: "Electronics", href: "/categories" }, { label: "Men's Fashion", href: "/categories" }, { label: "Women's Fashion", href: "/categories" }] },
  { title: "Account", links: [{ label: "My Account", href: "/account" }, { label: "Order History", href: "/orders" }, { label: "Wishlist", href: "/wishlist" }, { label: "Shopping Cart", href: "/cart" }, { label: "Sign In", href: "/login" }, { label: "Create Account", href: "/register" }] },
  { title: "Support", links: [{ label: "Contact Us", href: "/support" }, { label: "Help Center", href: "/support" }, { label: "Shipping Info", href: "/support" }, { label: "Returns & Refunds", href: "/support" }, { label: "Track Order", href: "/orders" }] },
  { title: "Legal", links: [{ label: "Privacy Policy", href: "/privacy" }, { label: "Terms of Service", href: "/terms" }, { label: "Cookie Policy", href: "/privacy" }] },
];

const benefits = [
  { icon: Truck, title: "Free Shipping", detail: "On orders over 500 EGP" },
  { icon: RotateCcw, title: "Easy Returns", detail: "14-day return policy" },
  { icon: ShieldCheck, title: "Secure Payment", detail: "100% secure checkout" },
  { icon: Headset, title: "24/7 Support", detail: "Contact us anytime" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto">
      <section className="border-y border-green-50 bg-[#effcf4]">
        <div className="mx-auto grid max-w-[1620px] grid-cols-2 gap-4 px-4 py-5 sm:grid-cols-4 xl:px-6">
          {benefits.map(({icon:Icon,title,detail})=><div key={title} className="flex items-center gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#dcfce7] text-[#16a34a]"><Icon className="size-[19px]"/></span><span><strong className="block text-xs font-bold text-slate-800">{title}</strong><small className="mt-0.5 block text-[10px] text-slate-500">{detail}</small></span></div>)}
        </div>
      </section>
      <div className="bg-[#111827] text-slate-300">
        <div className="mx-auto grid max-w-[1620px] gap-9 px-4 py-10 sm:grid-cols-2 lg:grid-cols-[2.1fr_repeat(4,1fr)] xl:px-6">
          <div className="max-w-[360px]">
            <Link href="/" aria-label="FreshCart home" className="inline-flex items-center rounded-md bg-white px-3 py-1.5"><Image src="/images/freshcart-logo.png" alt="FreshCart" width={150} height={38} className="h-[30px] w-auto object-contain" /></Link>
            <p className="mt-5 text-[11px] leading-[1.8] text-slate-400">FreshCart is your one-stop destination for quality products. From fashion to electronics, we bring you the best brands at competitive prices with a seamless shopping experience.</p>
            <div className="mt-4 space-y-2.5 text-[11px] text-slate-400">
              <a className="group flex items-center gap-2 transition-colors hover:text-[#16a34a]" href="tel:+18001234567"><Phone className="size-3.5 text-slate-400 transition-colors group-hover:text-[#16a34a]"/>+1 (800) 123-4567</a>
              <a className="group flex items-center gap-2 transition-colors hover:text-[#16a34a]" href="mailto:support@freshcart.com"><Mail className="size-3.5 text-slate-400 transition-colors group-hover:text-[#16a34a]"/>support@freshcart.com</a>
              <p className="flex items-center gap-2"><MapPin className="size-3.5 shrink-0 text-[#16a34a]"/>123 Commerce Street, New York, NY 10001</p>
            </div>
            <div className="mt-5 flex gap-2.5">{["f", "𝕏", "◎", "▶"].map((mark) => <span key={mark} aria-hidden="true" className="flex size-8 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-slate-300">{mark}</span>)}</div>
          </div>
          {footerGroups.map(group=><div key={group.title}><h2 className="text-[13px] font-bold text-white">{group.title}</h2><ul className="mt-5 space-y-3">{group.links.map(link=><li key={link.label}><Link href={link.href} className="text-[11px] text-slate-400 transition-colors hover:text-[#16a34a]">{link.label}</Link></li>)}</ul></div>)}
        </div>
        <div className="border-t border-slate-700/60">
          <div className="mx-auto flex max-w-[1620px] flex-wrap items-center justify-between gap-3 px-4 py-4 text-[10px] text-slate-500 xl:px-6"><p>© 2026 FreshCart. All rights reserved.</p><p className="flex items-center gap-2"><CreditCard className="size-3.5"/>Visa <span className="mx-1">•</span><CreditCard className="size-3.5"/>Mastercard <span className="mx-1">•</span>PayPal</p></div>
        </div>
      </div>
    </footer>
  );
}
