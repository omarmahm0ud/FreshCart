"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Apple, ArrowRight, Check, Mail, Play, Tag, Truck } from "lucide-react";

export function HomeEngagementPanels() {
  const [email, setEmail] = useState("");
  const [newsletterMessage, setNewsletterMessage] = useState("");
  const [appMessage, setAppMessage] = useState("");

  function handleNewsletterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedEmail = email.trim();

    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setNewsletterMessage("Please enter a valid email address.");
      return;
    }

    // The supplied API collection has no newsletter subscription endpoint.
    // Do not claim the address was subscribed or send it to an undocumented route.
    setNewsletterMessage("Your email is ready, but newsletter signup is not connected yet.");
  }

  function handleAppClick() {
    // No official FreshCart App Store / Google Play URLs were supplied.
    setAppMessage("FreshCart app download links are not configured yet.");
  }

  return (
    <section className="mx-auto mt-10 grid max-w-[1500px] gap-4 rounded-[28px] border border-emerald-100 bg-gradient-to-br from-[#f2fff8] via-white to-[#fff5f7] p-4 sm:p-6 lg:grid-cols-[1.65fr_1fr] lg:gap-5 lg:p-7">
      <div className="flex min-w-0 flex-col justify-center lg:border-r lg:border-emerald-100 lg:pr-7">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#00b879] text-white shadow-md shadow-emerald-200"><Mail className="size-5" /></span>
          <span><strong className="block text-[10px] font-extrabold uppercase tracking-wider text-[#00a76a]">Newsletter</strong><small className="block text-[9px] text-slate-500">50,000+ subscribers</small></span>
        </div>
        <h2 className="mt-4 text-xl font-extrabold leading-tight text-slate-900 sm:text-2xl">Get the Freshest Updates <span className="text-[#00a76a]">Delivered Free</span></h2>
        <p className="mt-2 text-xs text-slate-500">Weekly recipes, seasonal offers &amp; exclusive member perks.</p>
        <div className="mt-4 flex flex-wrap gap-2 text-[10px] font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-white px-3 py-2"><Check className="size-3 text-emerald-600" />Fresh Picks Weekly</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-white px-3 py-2"><Truck className="size-3 text-emerald-600" />Free Delivery Codes</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-white px-3 py-2"><Tag className="size-3 text-emerald-600" />Member-Only Deals</span>
        </div>
        <form onSubmit={handleNewsletterSubmit} className="mt-4 flex max-w-[620px] flex-col gap-2 sm:flex-row">
          <label className="sr-only" htmlFor="home-newsletter-email">Email address</label>
          <input id="home-newsletter-email" type="email" autoComplete="email" value={email} onChange={(event) => { setEmail(event.target.value); setNewsletterMessage(""); }} placeholder="you@example.com" className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-xs text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
          <button type="submit" className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#00a96b] px-5 text-xs font-bold text-white shadow-md shadow-emerald-200 transition hover:bg-[#008f5a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2">Subscribe <ArrowRight className="size-4" /></button>
        </form>
        <p aria-live="polite" className={`mt-2 min-h-4 text-[10px] ${newsletterMessage.startsWith("Please") ? "text-red-600" : "text-slate-500"}`}>{newsletterMessage || "✦ Unsubscribe anytime. No spam, ever."}</p>
      </div>

      <div className="relative flex min-w-0 flex-col justify-center overflow-hidden rounded-2xl bg-[#101d2d] p-5 text-white sm:p-6">
        <div className="pointer-events-none absolute -right-14 -top-20 size-56 rounded-full bg-emerald-500/10 blur-2xl" />
        <div className="relative">
          <span className="inline-flex rounded-full bg-emerald-500/20 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-emerald-300">Mobile App</span>
          <h2 className="mt-3 text-xl font-extrabold">Shop Faster on Our App</h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">Get app-exclusive deals &amp; 15% off your first order.</p>
          <div className="mt-5 grid gap-2">
            <button type="button" onClick={handleAppClick} className="flex min-h-12 items-center gap-3 rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-left transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
              <Apple className="size-5 shrink-0" /><span><small className="block text-[8px] text-slate-400">Download on the</small><strong className="text-xs">App Store</strong></span>
            </button>
            <button type="button" onClick={handleAppClick} className="flex min-h-12 items-center gap-3 rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-left transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
              <Play className="size-5 shrink-0 fill-current" /><span><small className="block text-[8px] text-slate-400">GET IT ON</small><strong className="text-xs">Google Play</strong></span>
            </button>
          </div>
          <p aria-live="polite" className="mt-2 min-h-4 text-[10px] text-amber-300">{appMessage}</p>
          <p className="mt-2 text-[10px] text-amber-300">★★★★★ <span className="ml-1 text-slate-300">4.9 · 100K+ downloads</span></p>
        </div>
      </div>
    </section>
  );
}
