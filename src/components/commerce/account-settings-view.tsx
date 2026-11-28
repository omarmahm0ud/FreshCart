"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { changePasswordSchema, profileSchema, type ChangePasswordFormValues, type ProfileFormValues } from "@/lib/account.schema";
import { LockKeyhole, UserRound } from "lucide-react";
import { AccountAreaLayout } from "@/components/commerce/account-area-layout";

type Notice = { type: "error" | "success"; text: string } | null;

export function AccountSettingsView() {
  const router = useRouter();
  const { data: session, update: updateSession } = useSession();
  const [profileNotice, setProfileNotice] = useState<Notice>(null);
  const [passwordNotice, setPasswordNotice] = useState<Notice>(null);
  const [profileBusy, setProfileBusy] = useState(false);
  const [passwordBusy, setPasswordBusy] = useState(false);
  const field = "mt-2 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15";
  const profileForm = useForm<ProfileFormValues>({ mode: "all", resolver: zodResolver(profileSchema), defaultValues: { name: "", email: "", phone: "" } });
  const passwordForm = useForm<ChangePasswordFormValues>({ mode: "all", resolver: zodResolver(changePasswordSchema), defaultValues: { currentPassword: "", password: "", rePassword: "" } });

  useEffect(() => {
    profileForm.reset({ name: session?.user?.name && session.user.name !== "My Account" ? session.user.name : "", email: session?.user?.email ?? "", phone: profileForm.getValues("phone") });
  }, [session?.user?.name, session?.user?.email]);

  async function updateProfile(values: ProfileFormValues) {
    setProfileBusy(true); setProfileNotice(null);
    try {
      const response = await fetch("/api/auth/update-profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      const payload: unknown = await response.json().catch(() => null);
      const message = typeof payload === "object" && payload !== null && "message" in payload && typeof payload.message === "string" ? payload.message : "Unable to update your profile.";
      if (response.status === 401) { router.replace("/login"); return; }
      if (!response.ok) throw new Error(message);
      try { await updateSession({ name: values.name.trim() }); } catch { router.refresh(); }
      setProfileNotice({ type: "success", text: message });
    } catch (reason) { setProfileNotice({ type: "error", text: reason instanceof Error ? reason.message : "Unable to update your profile." }); }
    finally { setProfileBusy(false); }
  }

  async function changePassword(values: ChangePasswordFormValues) {
    setPasswordBusy(true); setPasswordNotice(null);
    try {
      const response = await fetch("/api/auth/change-password", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      const payload: unknown = await response.json().catch(() => null);
      const message = typeof payload === "object" && payload !== null && "message" in payload && typeof payload.message === "string" ? payload.message : "Unable to update your password.";
      if (response.status === 401) { router.replace("/login"); return; }
      if (!response.ok) throw new Error(message);
      setPasswordNotice({ type: "success", text: message }); passwordForm.reset();
    } catch (reason) { setPasswordNotice({ type: "error", text: reason instanceof Error ? reason.message : "Unable to update your password." }); }
    finally { setPasswordBusy(false); }
  }

  const notice = (value: Notice) => value && <p role="status" className={`mt-4 rounded-lg border p-3 text-sm ${value.type === "success" ? "border-green-200 bg-green-50 text-green-800" : "border-red-200 bg-red-50 text-red-700"}`}>{value.text}</p>;
  return <AccountAreaLayout activePage="settings">
      <div className="min-w-0 space-y-4">
        <div className="mb-1"><h2 className="text-lg font-bold text-slate-900">Account Settings</h2><p className="mt-1 text-sm text-slate-500">Update your profile information and change your password</p></div>
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="p-5 sm:p-6">
            <div className="flex items-center gap-3"><span className="rounded-lg bg-green-100 p-2.5 text-green-700"><UserRound className="size-5" /></span><div><h3 className="text-base font-semibold text-slate-900">Profile Information</h3><p className="mt-0.5 text-xs text-slate-500">Update your personal details</p></div></div>
            {notice(profileNotice)}
            <form onSubmit={profileForm.handleSubmit(updateProfile)} className="mt-5 space-y-4">
              <label className="block text-sm font-medium text-slate-700">Full Name<input {...profileForm.register("name")} autoComplete="name" placeholder="Enter your full name" className={field} />{profileForm.formState.errors.name?.message && <span className="mt-1 block text-xs text-red-600">{profileForm.formState.errors.name.message}</span>}</label>
              <label className="block text-sm font-medium text-slate-700">Email Address<input {...profileForm.register("email")} type="email" autoComplete="email" placeholder="Enter your email" className={field} />{profileForm.formState.errors.email?.message && <span className="mt-1 block text-xs text-red-600">{profileForm.formState.errors.email.message}</span>}</label>
              <label className="block text-sm font-medium text-slate-700">Phone Number<input {...profileForm.register("phone")} type="tel" autoComplete="tel" placeholder="01xxxxxxxxx" className={field} />{profileForm.formState.errors.phone?.message && <span className="mt-1 block text-xs text-red-600">{profileForm.formState.errors.phone.message}</span>}</label>
              <button disabled={profileBusy} className="h-10 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm disabled:opacity-50">{profileBusy ? "Saving..." : "Save Changes"}</button>
            </form>
          </div>
          <div className="border-t border-slate-100 bg-slate-50 px-5 py-5 sm:px-6">
            <h3 className="text-sm font-semibold text-slate-900">Account Information</h3>
            <dl className="mt-3 space-y-2 text-xs"><div className="flex justify-between"><dt className="text-slate-500">User ID</dt><dd className="font-medium text-slate-600">—</dd></div><div className="flex justify-between"><dt className="text-slate-500">Role</dt><dd className="font-medium text-green-700">User</dd></div></dl>
          </div>
        </section>
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3"><span className="rounded-lg bg-amber-100 p-2.5 text-amber-700"><LockKeyhole className="size-5" /></span><div><h3 className="text-base font-semibold text-slate-900">Change Password</h3><p className="mt-0.5 text-xs text-slate-500">Update your account password</p></div></div>
          {notice(passwordNotice)}
          <form onSubmit={passwordForm.handleSubmit(changePassword)} className="mt-5 space-y-4">
            <label className="block text-sm font-medium text-slate-700">Current Password<input {...passwordForm.register("currentPassword")} type="password" autoComplete="current-password" placeholder="Enter your current password" className={field} />{passwordForm.formState.errors.currentPassword?.message && <span className="mt-1 block text-xs text-red-600">{passwordForm.formState.errors.currentPassword.message}</span>}</label>
            <label className="block text-sm font-medium text-slate-700">New Password<input {...passwordForm.register("password")} type="password" autoComplete="new-password" placeholder="Enter your new password" className={field} /><span className="mt-1 block text-xs text-slate-500">Must be at least 6 characters</span>{passwordForm.formState.errors.password?.message && <span className="mt-1 block text-xs text-red-600">{passwordForm.formState.errors.password.message}</span>}</label>
            <label className="block text-sm font-medium text-slate-700">Confirm New Password<input {...passwordForm.register("rePassword")} type="password" autoComplete="new-password" placeholder="Confirm your new password" className={field} />{passwordForm.formState.errors.rePassword?.message && <span className="mt-1 block text-xs text-red-600">{passwordForm.formState.errors.rePassword.message}</span>}</label>
            <button disabled={passwordBusy} className="h-10 rounded-lg bg-[#e87900] px-5 text-sm font-semibold text-white shadow-sm disabled:opacity-50">{passwordBusy ? "Updating..." : "Change Password"}</button>
          </form>
        </section>
      </div>
    </AccountAreaLayout>;
}
