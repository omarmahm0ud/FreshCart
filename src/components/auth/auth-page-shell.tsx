import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { CheckCircle2, LockKeyhole, Mail, ShieldCheck, Truck } from "lucide-react";

type AuthPageMode = "login" | "register" | "recovery";

export function AuthPageShell({
  mode,
  title,
  description,
  children,
}: {
  mode: AuthPageMode;
  title?: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="mx-auto grid min-h-[620px] w-full max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:py-14">
      <aside className="order-2 mx-auto flex w-full max-w-[520px] flex-col items-center text-center lg:order-1">
        {mode === "login" ? (
          <>
            <div className="w-full overflow-hidden rounded-xl bg-white shadow-md">
              <Image src="/images/auth-login-cart.jpeg" alt="Shopping cart filled with fresh groceries" width={1024} height={1024} priority className="h-auto w-full object-contain" />
            </div>
            <h2 className="mt-4 text-2xl font-bold leading-tight text-foreground sm:text-3xl">FreshCart - Your One-Stop Shop for Fresh Products</h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">Join thousands of happy customers who trust FreshCart for their daily grocery needs</p>
            <div className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-3 text-xs font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-2"><Truck className="size-4 text-primary" />Free Delivery</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck className="size-4 text-primary" />Secure Payment</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 className="size-4 text-primary" />24/7 Support</span>
            </div>
          </>
        ) : mode === "register" ? (
          <div className="w-full text-left">
            <h2 className="text-3xl font-bold leading-tight text-foreground">Welcome to <span className="text-primary">FreshCart</span></h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">Join thousands of happy customers who enjoy fresh groceries delivered right to their doorstep.</p>
            <div className="mt-7 grid gap-5">
              {[
                ["Premium Quality", "Premium quality products sourced from trusted suppliers.", "star"],
                ["Fast Delivery", "Same-day delivery available in most areas.", "truck"],
                ["Secure Shopping", "Your data and payments are completely secure.", "shield"],
              ].map(([heading, copy, icon]) => (
                <div key={heading} className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                    {icon === "truck" ? <Truck className="size-5" /> : icon === "shield" ? <ShieldCheck className="size-5" /> : <CheckCircle2 className="size-5" />}
                  </span>
                  <span><strong className="block text-sm font-semibold">{heading}</strong><span className="mt-1 block text-xs text-muted-foreground">{copy}</span></span>
                </div>
              ))}
            </div>
            <div className="mt-7 rounded-lg border border-border bg-card p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <Image src="/images/auth-register-avatar.jpeg" alt="Customer avatar" width={44} height={44} className="size-11 rounded-full" />
                <div><p className="text-sm font-semibold">Sarah Johnson</p><p className="text-sm tracking-wide text-amber-400">★★★★★</p></div>
              </div>
              <p className="mt-3 text-xs italic leading-5 text-muted-foreground">“FreshCart has transformed my shopping experience. The quality of the products is outstanding, and the delivery is always on time. Highly recommend!”</p>
            </div>
          </div>
        ) : (
          <>
            <div className="relative flex aspect-[1.6/1] w-full items-center justify-center overflow-hidden rounded-xl bg-[#effcf5] shadow-md">
              <span className="absolute left-[8%] top-[10%] size-16 rounded-full bg-[#e1f9eb]" />
              <span className="absolute right-[12%] top-[18%] size-12 rounded-full bg-[#e1f9eb]" />
              <span className="absolute bottom-[12%] right-[8%] size-20 rounded-full bg-[#e1f9eb]" />
              <span className="relative z-10 flex size-24 rotate-[-5deg] items-center justify-center rounded-2xl bg-white shadow-lg"><span className="flex size-16 items-center justify-center rounded-xl bg-[#d9f8e5] text-primary"><LockKeyhole className="size-9" strokeWidth={2.8} /></span></span>
              <span className="absolute left-[31%] top-[38%] flex size-10 rotate-[-12deg] items-center justify-center rounded-xl bg-white text-primary shadow-md"><Mail className="size-5" /></span>
              <span className="absolute right-[29%] top-[40%] flex size-10 rotate-[12deg] items-center justify-center rounded-xl bg-white text-primary shadow-md"><ShieldCheck className="size-5" /></span>
              <span className="absolute bottom-[23%] flex gap-2"><i className="size-2 rounded-full bg-emerald-300"/><i className="size-2 rounded-full bg-emerald-400"/><i className="size-2 rounded-full bg-primary"/></span>
            </div>
            <h2 className="mt-4 text-2xl font-bold text-foreground sm:text-3xl">Reset Your Password</h2>
            <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">Don&apos;t worry, it happens to the best of us. We&apos;ll help you get back into your account in no time.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-2"><Mail className="size-3.5 text-primary"/>Email Verification</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck className="size-3.5 text-primary"/>Secure Reset</span>
              <span className="inline-flex items-center gap-2"><LockKeyhole className="size-3.5 text-primary"/>Encrypted</span>
            </div>
          </>
        )}
      </aside>

      <div className="order-1 mx-auto w-full max-w-[470px] lg:order-2">
        <div className="rounded-xl bg-card px-6 py-8 shadow-[0_8px_22px_rgba(15,23,42,0.13)] sm:px-8 sm:py-9">
          <div className="mb-6 text-center">
            <Link href="/" className="inline-flex items-center text-2xl font-extrabold tracking-tight" aria-label="FreshCart home">
              <span className="text-primary">Fresh</span><span className="text-foreground">Cart</span>
            </Link>
            {title && <h1 className="mt-3 text-xl font-bold text-foreground">{title}</h1>}
            {description && <p className="mt-2 text-xs leading-5 text-muted-foreground">{description}</p>}
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}
