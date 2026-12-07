import { AuthForm } from "@/components/AuthForm";

export const metadata = {
  title: "Sign Up — AgentStudio",
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string }>;
}) {
  const params = await searchParams;
  return <AuthForm mode="signup" redirectTo={params.redirectTo || "/dashboard"} />;
}
