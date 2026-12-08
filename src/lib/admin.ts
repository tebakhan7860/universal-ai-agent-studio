export const SUPER_ADMIN_EMAIL = "tebakhantebakhan64@gmail.com";

export function isSuperAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === SUPER_ADMIN_EMAIL;
}

export function maskApiKeyLast4(last4: string | null | undefined): string {
  if (!last4) return "••••••••";
  return `••••••••${last4}`;
}
