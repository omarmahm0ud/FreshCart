import { AuthPageShell } from "@/components/auth/auth-page-shell";
import { LoginForm } from "@/components/auth/auth-forms";

export default function LoginPage() {
  return (
    <AuthPageShell mode="login" title="Welcome Back!" description="Sign in to continue your fresh shopping experience.">
      <LoginForm />
    </AuthPageShell>
  );
}
