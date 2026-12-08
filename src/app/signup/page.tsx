import { AuthForm } from "@/components/AuthForm";
import { formatOAuthErrorMessage, sanitizeRedirectPath } from "@/lib/auth-helpers";

export const metadata = {
  title: "Sign Up — AI Agent Builder",
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{
    redirectTo?: string;
    error?: string;
    error_description?: string;
  }>;
}) {
  const params = await searchParams;
  const errorMsg = formatOAuthErrorMessage(params.error, params.error_description);

  return (
    <AuthForm
      mode="signup"
      redirectTo={sanitizeRedirectPath(params.redirectTo, "/dashboard/welcome")}
      initialError={errorMsg}
    />
  );
}
