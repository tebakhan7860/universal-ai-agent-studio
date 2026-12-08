export function sanitizeRedirectPath(
  path: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!path) return fallback;
  const trimmed = path.trim();
  // Allow only relative app paths; block protocol-relative (//) or backslash (/\) open redirects
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }
  return trimmed;
}

export function formatOAuthErrorMessage(
  errorCode: string | null | undefined,
  errorDescription?: string | null
): string | undefined {
  const code = (errorCode || "").toLowerCase();
  const desc = (errorDescription || "").toLowerCase();

  if (!code && !desc) return undefined;

  if (
    code === "access_denied" ||
    desc.includes("access_denied") ||
    desc.includes("403") ||
    desc.includes("unverified") ||
    desc.includes("testing") ||
    desc.includes("test user")
  ) {
    return (
      "Google Sign-In is restricted while the Google OAuth app is in Testing mode. " +
      "Add your Google account (e.g. tebakhantebakhan64@gmail.com or your tester email) under " +
      "Google Cloud Console -> OAuth consent screen -> Audience / Test users, and ensure " +
      "https://universal-ai-agent-studio.vercel.app is allowed in Supabase Redirect URLs. " +
      "You can still sign in or create an account below using email and password."
    );
  }

  if (code === "auth_callback_failed" || code === "server_error") {
    return (
      "Sign-in could not be completed. If you used Google Sign-In, verify that " +
      "https://universal-ai-agent-studio.vercel.app is allowed in Supabase Redirect URLs and " +
      "your account is listed under Google Cloud Console Test users, or sign in below with email and password."
    );
  }

  return errorDescription || "Authentication could not be completed. Please try again or use email and password below.";
}
