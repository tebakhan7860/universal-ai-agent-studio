import { AuthForm } from "@/components/AuthForm";

export const metadata = {
  title: "Log In — AgentStudio",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string; error?: string }>;
}) {
  const params = await searchParams;
  const errorMsg =
    params.error === "auth_callback_failed"
      ? "Sign-in callback could not be completed. Please try signing in again."
      : undefined;

  return (
    <AuthForm
      mode="login"
      redirectTo={params.redirectTo || "/dashboard"}
      initialError={errorMsg}
    />
  );
}
