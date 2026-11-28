import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { ForgotPasswordForm } from "@/components/auth/auth-forms";

export default function ForgetPasswordPage() {
  return (
    <AuthPageShell mode="recovery">
      <ForgotPasswordForm />
    </AuthPageShell>
  );
}
