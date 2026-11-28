"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { Check, KeyRound, LockKeyhole, Mail } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import {
  forgotEmailSchema,
  loginSchema,
  registerSchema,
  resetCodeSchema,
  resetPasswordSchema,
  type LoginFormValues,
  type RegisterFormValues,
} from "@/lib/auth.schema";
import type { infer as ZodInfer } from "zod";

type Notice = { kind: "error" | "success"; text: string } | null;
type AuthFieldError = { message?: string } | undefined;

function AuthInput({
  label,
  type = "text",
  placeholder,
  autoComplete,
  error,
  registration,
}: {
  label: string;
  type?: string;
  placeholder: string;
  autoComplete?: string;
  error?: AuthFieldError;
  registration: UseFormRegisterReturn;
}) {
  return (
    <label className="grid gap-2 text-sm font-medium text-foreground">
      {label}
      <input
        {...registration}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        className="h-12 w-full rounded-lg border border-input bg-background px-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
      />
      {error?.message ? <span role="alert" className="text-xs font-normal text-destructive">{error.message}</span> : null}
    </label>
  );
}

function NoticeMessage({ notice }: { notice: Notice }) {
  if (!notice) return null;
  return (
    <p role="status" aria-live="polite" className={`rounded-lg px-4 py-3 text-sm ${notice.kind === "error" ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}>
      {notice.text}
    </p>
  );
}

async function postAuth(path: string, body: Record<string, string>) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload: unknown = await response.json().catch(() => null);
  const message = payload && typeof payload === "object" && "message" in payload && typeof payload.message === "string"
    ? payload.message
    : response.ok ? "Your request was successful." : "Something went wrong. Please try again.";
  if (!response.ok) throw new Error(message);
  return message;
}

export function LoginForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginFormValues) {
    setBusy(true);
    setNotice(null);
    try {
      const result = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });
      if (!result || result.error) throw new Error("Invalid email or password. Please try again.");
      router.replace("/");
      router.refresh();
    } catch (error) {
      setNotice({ kind: "error", text: error instanceof Error ? error.message : "Unable to sign in." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5">
      <div className="flex items-center gap-3 text-[10px] font-medium uppercase text-muted-foreground"><span className="h-px flex-1 bg-border" />Or continue with email<span className="h-px flex-1 bg-border" /></div>
      <div className="grid gap-2">
        <AuthInput label="Email Address" type="email" placeholder="Enter your email" autoComplete="email" registration={register("email")} error={errors.email} />
      </div>
      <div className="grid gap-2">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="login-password" className="text-sm font-medium">Password</label>
          <Link href="/forget-password" className="text-sm font-semibold text-primary hover:underline">Forgot Password?</Link>
        </div>
        <input id="login-password" {...register("password")} type="password" placeholder="Enter your password" autoComplete="current-password" aria-invalid={Boolean(errors.password)} className="h-12 rounded-lg border border-input bg-background px-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15" />
        {errors.password?.message ? <span role="alert" className="text-xs text-destructive">{errors.password.message}</span> : null}
      </div>
      <NoticeMessage notice={notice} />
      <button disabled={busy} type="submit" className="h-12 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60">{busy ? "Signing in…" : "Sign In"}</button>
      <p className="text-center text-sm text-muted-foreground">New to FreshCart? <Link href="/register" className="font-semibold text-primary hover:underline">Create an account</Link></p>
    </form>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", password: "", rePassword: "", phone: "" },
  });

  async function onSubmit(values: RegisterFormValues) {
    setBusy(true);
    setNotice(null);
    try {
      await postAuth("/api/auth/register", values);
      const result = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });
      if (!result || result.error) {
        throw new Error("Account created, but automatic sign-in failed. Please sign in.");
      }
      router.replace("/");
      router.refresh();
    } catch (error) {
      setNotice({ kind: "error", text: error instanceof Error ? error.message : "Unable to create your account." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4">
      <div className="flex items-center gap-3 text-[10px] font-medium uppercase text-muted-foreground"><span className="h-px flex-1 bg-border" />Register with email<span className="h-px flex-1 bg-border" /></div>
      <AuthInput label="Full Name" placeholder="Enter your full name" autoComplete="name" registration={register("name")} error={errors.name} />
      <AuthInput label="Email Address" type="email" placeholder="you@example.com" autoComplete="email" registration={register("email")} error={errors.email} />
      <AuthInput label="Password" type="password" placeholder="Create a password" autoComplete="new-password" registration={register("password")} error={errors.password} />
      <AuthInput label="Confirm Password" type="password" placeholder="Confirm your password" autoComplete="new-password" registration={register("rePassword")} error={errors.rePassword} />
      <AuthInput label="Phone Number" type="tel" placeholder="01xxxxxxxxx" autoComplete="tel" registration={register("phone")} error={errors.phone} />
      <label className="flex items-start gap-3 text-sm text-muted-foreground">
        <input type="checkbox" required className="mt-1 size-4 accent-primary" />
        <span>I agree to the Terms of Service and Privacy Policy.</span>
      </label>
      <NoticeMessage notice={notice} />
      <button disabled={busy} type="submit" className="h-12 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60">{busy ? "Creating account…" : "Create My Account"}</button>
      <p className="text-center text-sm text-muted-foreground">Already have an account? <Link href="/login" className="font-semibold text-primary hover:underline">Sign In</Link></p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const emailForm = useForm<ZodInfer<typeof forgotEmailSchema>>({ resolver: zodResolver(forgotEmailSchema), mode: "onTouched", defaultValues: { email: "" } });
  const codeForm = useForm<ZodInfer<typeof resetCodeSchema>>({ resolver: zodResolver(resetCodeSchema), mode: "onTouched", defaultValues: { resetCode: "" } });
  const passwordForm = useForm<ZodInfer<typeof resetPasswordSchema>>({ resolver: zodResolver(resetPasswordSchema), mode: "onTouched", defaultValues: { newPassword: "", confirmPassword: "" } });

  async function submitEmail(values: ZodInfer<typeof forgotEmailSchema>) {
    setBusy(true); setNotice(null);
    try {
      await postAuth("/api/auth/forgot-password", { email: values.email });
      setEmail(values.email); setStep(2);
      setNotice({ kind: "success", text: "If the email is registered, a reset code has been sent." });
    } catch (error) {
      setNotice({ kind: "error", text: error instanceof Error ? error.message : "Unable to reset password." });
    } finally { setBusy(false); }
  }

  async function submitCode(values: ZodInfer<typeof resetCodeSchema>) {
    setBusy(true); setNotice(null);
    try {
      await postAuth("/api/auth/verify-reset-code", { resetCode: values.resetCode });
      setStep(3); setNotice({ kind: "success", text: "Reset code accepted. Choose a new password." });
    } catch (error) {
      setNotice({ kind: "error", text: error instanceof Error ? error.message : "Unable to reset password." });
    } finally { setBusy(false); }
  }

  async function submitPassword(values: ZodInfer<typeof resetPasswordSchema>) {
    setBusy(true); setNotice(null);
    try {
      await postAuth("/api/auth/reset-password", { email, newPassword: values.newPassword });
      setNotice({ kind: "success", text: "Your password has been reset. You can now sign in." });
      router.replace("/login");
    } catch (error) {
      setNotice({ kind: "error", text: error instanceof Error ? error.message : "Unable to reset password." });
    } finally { setBusy(false); }
  }

  async function resendCode() {
    if (!email || resending) return;
    setResending(true); setNotice(null);
    try {
      await postAuth("/api/auth/forgot-password", { email });
      setNotice({ kind: "success", text: "If the email is registered, a new reset code has been sent." });
    } catch (error) {
      setNotice({ kind: "error", text: error instanceof Error ? error.message : "Unable to resend the code." });
    } finally { setResending(false); }
  }

  return (
    <div className="grid gap-5">
      <div className="text-center">
        <h1 className="text-xl font-bold text-foreground">{step === 1 ? "Forgot Password?" : step === 2 ? "Check Your Email" : "Create New Password"}</h1>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">{step === 1 ? "No worries, we'll send you a reset code" : step === 2 ? `Enter the 6-digit code sent to ${email}` : "Your new password must be different from previous passwords"}</p>
      </div>
      <div className="mx-auto flex w-full max-w-[210px] items-center justify-center">
        {[1, 2, 3].map((item) => (
          <div key={item} className="flex flex-1 items-center last:flex-none">
            <span className={`flex size-8 shrink-0 items-center justify-center rounded-full ${step >= item ? "bg-primary text-primary-foreground ring-4 ring-primary/10" : "bg-muted text-muted-foreground"}`}>
              {step > item ? <Check className="size-4" /> : item === 1 ? <Mail className="size-4" /> : item === 2 ? <KeyRound className="size-4" /> : <LockKeyhole className="size-4" />}
            </span>
            {item < 3 && <span className={`h-0.5 flex-1 ${step > item ? "bg-primary" : "bg-border"}`} />}
          </div>
        ))}
      </div>
      {step === 1 ? (
        <form onSubmit={emailForm.handleSubmit(submitEmail)} noValidate className="grid gap-5">
          <AuthInput label="Email Address" type="email" placeholder="Enter your email address" autoComplete="email" registration={emailForm.register("email")} error={emailForm.formState.errors.email} />
          <NoticeMessage notice={notice} />
          <button disabled={busy} type="submit" className="h-12 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60">{busy ? "Please wait…" : "Send Reset Code"}</button>
        </form>
      ) : step === 2 ? (
        <form onSubmit={codeForm.handleSubmit(submitCode)} noValidate className="grid gap-5">
          <AuthInput label="Verification Code" placeholder="Enter 6-digit code" registration={codeForm.register("resetCode")} error={codeForm.formState.errors.resetCode} />
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <button type="button" onClick={resendCode} disabled={resending || busy} className="font-semibold text-primary hover:underline disabled:opacity-50">{resending ? "Sending…" : "Resend Code"}</button>
            <button type="button" onClick={() => { setStep(1); setNotice(null); }} disabled={busy} className="text-muted-foreground hover:text-foreground hover:underline disabled:opacity-50">Change email address</button>
          </div>
          <NoticeMessage notice={notice} />
          <button disabled={busy} type="submit" className="h-12 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60">{busy ? "Please wait…" : "Verify Code"}</button>
        </form>
      ) : (
        <form onSubmit={passwordForm.handleSubmit(submitPassword)} noValidate className="grid gap-5">
          <AuthInput label="New Password" type="password" placeholder="Enter new password" autoComplete="new-password" registration={passwordForm.register("newPassword")} error={passwordForm.formState.errors.newPassword} />
          <AuthInput label="Confirm Password" type="password" placeholder="Confirm new password" autoComplete="new-password" registration={passwordForm.register("confirmPassword")} error={passwordForm.formState.errors.confirmPassword} />
          <NoticeMessage notice={notice} />
          <button disabled={busy} type="submit" className="h-12 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60">{busy ? "Please wait…" : "Reset Password"}</button>
        </form>
      )}
      <p className="text-center text-sm text-muted-foreground">Remember your password? <Link href="/login" className="font-semibold text-primary hover:underline">Sign In</Link></p>
    </div>
  );
}
