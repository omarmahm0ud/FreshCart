import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { getVerifiedSession } from "@/lib/auth-session";

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  const authSession = await getServerSession(authOptions);
  if (!authSession) redirect("/login");

  const session = await getVerifiedSession();
  if (session === "unauthenticated") redirect("/login");

  if (session === "unavailable") {
    return (
      <section className="mx-auto flex min-h-[45vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
        <h1 className="font-heading text-2xl font-bold">We couldn’t verify your session</h1>
        <p className="mt-3 text-sm text-muted-foreground">Your account service is temporarily unavailable. Please try again in a moment.</p>
        <Link href="/" className="mt-6 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Back to home</Link>
      </section>
    );
  }

  return children;
}
