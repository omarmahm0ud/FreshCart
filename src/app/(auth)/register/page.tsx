import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { RegisterForm } from "@/components/auth/auth-forms";

export default function RegisterPage() {
  return (
    <AuthPageShell mode="register" title="Create Your Account" description="Start your fresh journey with us today">
      <RegisterForm />
    </AuthPageShell>
  );
}
