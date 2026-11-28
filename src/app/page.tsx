import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgePercent, Headphones, ShieldCheck, Truck, RotateCcw, Smartphone, ShoppingBag } from "lucide-react";
import { ProductCard } from "@/components/products/product-card";
import { getPublicResource } from "@/lib/api";
import type { Category, Product } from "@/types/catalog";

export const metadata = { title: { absolute: "FreshCart" } };

const benefits = [
  { icon: Truck, title: "Free Shipping", description: "On orders over 500 EGP", tone: "text-blue-500 bg-blue-50" },
  { icon: ShieldCheck, title: "Secure Payment", description: "100% secure transactions", tone: "text-emerald-600 bg-emerald-50" },
  { icon: RotateCcw, title: "Easy Returns", description: "14-day return policy", tone: "text-orange-500 bg-orange-50" },
  { icon: Headphones, title: "24/7 Support", description: "Dedicated support team", tone: "text-violet-500 bg-violet-50" },
];

export default async function Home() {
  const [categoryResponse, productResponse] = await Promise.all([
    getPublicResource<Category[]>("/categories?limit=10"),
    getPublicResource<Product[]>("/products?limit=20"),
  ]);
  const categories = Array.isArray(categoryResponse?.data) ? categoryResponse.data : [];
  const products = Array.isArray(productResponse?.data) ? productResponse.data : [];

  return (
    <div className="pb-10">
      <section className="relative isolate min-h-[250px] overflow-hidden bg-[#079b51] text-white sm:min-h-[280px] lg:min-h-[300px]">
        <Image src="/images/freshcart-hero.webp" alt="Fresh vegetables and produce in a supermarket" fill priority sizes="100vw" className="-z-20 object-cover object-center" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#00a84f]/95 via-[#00a84f]/75 to-[#00a84f]/45" />
        <div className="mx-auto flex min-h-[250px] max-w-[1620px] items-center px-6 py-10 sm:min-h-[280px] lg:min-h-[300px] xl:px-10">
          <div className="max-w-[520px]">
            <h1 className="text-3xl font-extrabold leading-[1.12] tracking-tight sm:text-4xl lg:text-[46px]">Fresh Products Delivered<br className="hidden sm:block" /> to your Door</h1>
            <p className="mt-3 text-sm font-medium text-white/90">Get 20% off your first order</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/products" className="inline-flex h-10 items-center gap-2 rounded-md bg-white px-5 text-xs font-bold text-[#079b51] shadow-sm transition hover:-translate-y-0.5">Shop Now <ArrowRight className="size-4" /></Link>
              <Link href="/products?sort=-priceAfterDiscount" className="inline-flex h-10 items-center rounded-md border border-white/80 bg-white/10 px-5 text-xs font-bold text-white transition hover:bg-white/20">View Deals</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1500px] grid-cols-2 gap-3 px-4 py-5 sm:grid-cols-4 sm:gap-4 sm:px-6">
        {benefits.map(({ icon: Icon, title, description, tone }) => (
          <div key={title} className="flex min-h-[62px] items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-3 sm:px-4">
            <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${tone}`}><Icon className="size-[17px]" /></span>
            <span className="min-w-0"><strong className="block text-[11px] font-bold text-slate-800 sm:text-xs">{title}</strong><small className="mt-0.5 block text-[9px] text-slate-500 sm:text-[10px]">{description}</small></span>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-[1500px] px-4 pt-5 sm:px-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="border-l-[3px] border-[#16a34a] pl-2 text-lg font-bold text-slate-800">Shop By <span className="text-[#16a34a]">Category</span></h2>
          <Link href="/categories" className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#16a34a] hover:underline sm:text-xs">View All Categories <ArrowUpRight className="size-3.5" /></Link>
        </div>
        {categories.length ? (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-10">
            {categories.slice(0, 10).map((category) => (
              <Link key={category._id} href={`/categories/${category._id}`} className="group flex min-h-[96px] flex-col items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-2 py-2.5 text-center transition hover:border-[#16a34a]/50 hover:shadow-sm">
                <div className="relative size-11 overflow-hidden rounded-full bg-slate-50">
                  {category.image ? <Image src={category.image} alt={category.name} fill sizes="44px" className="object-contain" unoptimized /> : <span className="flex h-full items-center justify-center text-lg text-[#16a34a]">✳</span>}
                </div>
                <span className="line-clamp-1 text-[10px] font-semibold text-slate-700 group-hover:text-[#16a34a]">{category.name}</span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-slate-200 px-5 py-8 text-center text-sm text-slate-500">Categories are temporarily unavailable. Please try again shortly.</div>
        )}
      </section>

      <section className="mx-auto grid max-w-[1500px] gap-3 px-4 py-8 sm:grid-cols-2 sm:px-6">
        <Link href="/products?sort=-priceAfterDiscount" className="group relative flex min-h-[154px] items-center overflow-hidden rounded-xl bg-gradient-to-r from-[#00a76a] to-[#008f55] px-5 py-5 text-white sm:px-7">
          <span className="absolute -right-8 -top-14 size-52 rounded-full border-[26px] border-white/10 transition-transform group-hover:scale-110" />
          <span className="absolute right-16 top-0 size-36 rounded-full bg-white/5" />
          <span className="relative max-w-[310px]"><span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-1 text-[9px] font-semibold"><BadgePercent className="size-3" /> Deal of the Day</span><strong className="mt-2 block text-xl font-extrabold">Fresh Organic Fruits</strong><span className="mt-1 block text-[10px] text-white/85">Get up to 40% off on selected organic fruits</span><span className="mt-2 block text-[10px] font-bold"><b className="mr-2 text-base">40% OFF</b> Use code: ORGANIC40</span><span className="mt-3 inline-flex h-7 items-center gap-1 rounded-full bg-white px-3 text-[9px] font-bold text-[#078f58]">Shop Now <ArrowRight className="size-3" /></span></span>
        </Link>
        <Link href="/products" className="group relative flex min-h-[154px] items-center overflow-hidden rounded-xl bg-gradient-to-r from-[#ff7b19] to-[#ff3155] px-5 py-5 text-white sm:px-7">
          <span className="absolute -right-10 -top-12 size-56 rounded-full border-[28px] border-white/10 transition-transform group-hover:scale-110" />
          <span className="absolute right-20 bottom-[-90px] size-44 rounded-full bg-white/10" />
          <span className="relative max-w-[310px]"><span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-1 text-[9px] font-semibold"><ShoppingBag className="size-3" /> New Arrivals</span><strong className="mt-2 block text-xl font-extrabold">Exotic Vegetables</strong><span className="mt-1 block text-[10px] text-white/90">Discover our latest collection of premium vegetables</span><span className="mt-2 block text-[10px] font-bold"><b className="mr-2 text-base">25% OFF</b> Use code: FRESH25</span><span className="mt-3 inline-flex h-7 items-center gap-1 rounded-full bg-white px-3 text-[9px] font-bold text-[#f04a35]">Explore Now <ArrowRight className="size-3" /></span></span>
        </Link>
      </section>

      <section className="mx-auto max-w-[1500px] px-4 pt-1 sm:px-6">
        <h2 className="mb-4 border-l-[3px] border-[#16a34a] pl-2 text-lg font-bold text-slate-800">Featured <span className="text-[#16a34a]">Products</span></h2>
        {products.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
            {products.slice(0, 20).map((product) => <ProductCard key={product._id} product={product} />)}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-slate-200 px-5 py-10 text-center"><p className="font-semibold">Products are temporarily unavailable</p><p className="mt-1 text-sm text-slate-500">We couldn’t load the catalog right now. Please refresh in a moment.</p></div>
        )}
      </section>

      <section className="mx-auto mt-10 grid max-w-[1500px] gap-3 px-4 sm:grid-cols-[1.25fr_.75fr] sm:px-6">
        <div className="rounded-2xl border border-emerald-100 bg-gradient-to-r from-[#f0fff7] to-[#fff5f7] p-5 sm:p-7">
          <div className="flex items-center gap-2 text-[#16a34a]"><span className="flex size-8 items-center justify-center rounded-lg bg-[#d9fbe9]"><BadgePercent className="size-4" /></span><span className="text-[9px] font-extrabold uppercase tracking-widest">Newsletter</span></div>
          <h2 className="mt-3 text-xl font-extrabold text-slate-900">Get the Freshest Updates <span className="text-[#16a34a]">Delivered Free</span></h2>
          <p className="mt-1 text-[10px] text-slate-500">Weekly recipes, seasonal offers & exclusive member perks.</p>
          <div className="mt-4 flex max-w-[500px] flex-wrap gap-2 text-[9px] font-medium text-slate-600"><span className="rounded-full bg-white px-2.5 py-1.5">✓ Fresh Picks Weekly</span><span className="rounded-full bg-white px-2.5 py-1.5">✓ Free Delivery Codes</span><span className="rounded-full bg-white px-2.5 py-1.5">✓ Member-Only Deals</span></div>
          <div className="mt-4 flex max-w-[500px] gap-2"><input type="email" aria-label="Email address for newsletter" placeholder="you@example.com" disabled className="h-9 min-w-0 flex-1 rounded-md border border-slate-200 bg-white px-3 text-[10px] text-slate-500" /><button type="button" disabled className="h-9 rounded-md bg-[#16a34a] px-4 text-[10px] font-bold text-white">Subscribe +</button></div>
        </div>
        <div className="relative overflow-hidden rounded-2xl bg-[#101d2d] p-5 text-white sm:p-6">
          <div className="absolute -right-14 -top-20 size-56 rounded-full bg-emerald-500/10 blur-2xl" />
          <div className="relative"><span className="inline-flex rounded-full bg-emerald-500/20 px-2 py-1 text-[8px] font-bold uppercase tracking-wider text-emerald-300">ENJOY APP</span><h2 className="mt-3 text-lg font-extrabold">Shop Faster on Our App</h2><p className="mt-1 text-[10px] leading-relaxed text-slate-300">Shop your favorite products faster with the FreshCart mobile experience.</p><div className="mt-4 grid gap-2"><div className="flex items-center gap-2 rounded-md bg-white/10 px-3 py-2"><Smartphone className="size-4 text-white" /><span><small className="block text-[7px] text-slate-400">Download on the</small><strong className="text-[10px]">App Store</strong></span></div><div className="flex items-center gap-2 rounded-md bg-white/10 px-3 py-2"><Smartphone className="size-4 text-white" /><span><small className="block text-[7px] text-slate-400">GET IT ON</small><strong className="text-[10px]">Google Play</strong></span></div></div><p className="mt-3 text-[9px] text-amber-300">★★★★★ <span className="ml-1 text-slate-300">4.9 • 100K+ downloads</span></p></div>
        </div>
      </section>
    </div>
  );
}
