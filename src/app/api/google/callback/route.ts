import crypto from "crypto";
import { google } from "googleapis";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createGoogleOAuthClient } from "@/lib/google-drive";
import { encryptSecret } from "@/lib/crypto";
import { getAppUrl } from "@/lib/utils";
import { sanitizeRedirectPath } from "@/lib/auth-helpers";

function verifyState(state: string): { userId: string; returnTo: string; ts: number } | null {
  const parts = state.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const secret = process.env.ENCRYPTION_SECRET || process.env.GOOGLE_CLIENT_SECRET || "state-key";
  const expected = crypto.createHmac("sha256", secret).update(payloadB64).digest("hex");
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      userId: string;
      returnTo: string;
      ts: number;
    };
    // Reject state tokens older than 20 minutes
    if (Date.now() - parsed.ts > 20 * 60 * 1000) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const stateParam = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");
  const appUrl = getAppUrl();

  const parsedState = stateParam ? verifyState(stateParam) : null;
  const returnTo = sanitizeRedirectPath(parsedState?.returnTo, "/dashboard");
  const sep = returnTo.includes("?") ? "&" : "?";

  if (oauthError) {
    const driveMsg =
      oauthError === "access_denied"
        ? "Google Drive access was denied (app may be in Testing mode). Add your Google email under Google Cloud Console -> OAuth consent screen -> Audience / Test users and retry."
        : `Google Drive authorization cancelled: ${oauthError}`;
    return NextResponse.redirect(
      `${appUrl}${returnTo}${sep}driveError=${encodeURIComponent(driveMsg)}`
    );
  }

  if (!code || !parsedState) {
    return NextResponse.redirect(
      `${appUrl}${returnTo}${sep}driveError=${encodeURIComponent(
        "Invalid or expired Google OAuth state. Please click 'Connect Your Memory' again."
      )}`
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.id !== parsedState.userId) {
    return NextResponse.redirect(`${appUrl}/login?redirectTo=${encodeURIComponent(returnTo)}`);
  }

  try {
    const oauth2Client = createGoogleOAuthClient();
    const { tokens } = await oauth2Client.getToken(code);

    if (!tokens.access_token) {
      throw new Error("Google did not return an access token.");
    }

    oauth2Client.setCredentials(tokens);

    let googleEmail: string | null = null;
    try {
      const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client });
      const userInfo = await oauth2.userinfo.get();
      googleEmail = userInfo.data.email ?? null;
    } catch {
      googleEmail = null;
    }

    // Preserve existing refresh_token if Google omits it on re-consent
    const { data: existing } = await supabase
      .from("google_oauth_tokens")
      .select("refresh_token_encrypted")
      .eq("user_id", user.id)
      .maybeSingle();

    const refreshTokenEncrypted = tokens.refresh_token
      ? encryptSecret(tokens.refresh_token)
      : existing?.refresh_token_encrypted ?? null;

    const { error: upsertError } = await supabase.from("google_oauth_tokens").upsert(
      {
        user_id: user.id,
        google_email: googleEmail,
        access_token_encrypted: encryptSecret(tokens.access_token),
        refresh_token_encrypted: refreshTokenEncrypted,
        token_expiry: tokens.expiry_date ? new Date(tokens.expiry_date).toISOString() : null,
        scope: tokens.scope ?? null,
      },
      { onConflict: "user_id" }
    );

    if (upsertError) {
      throw new Error(upsertError.message);
    }

    return NextResponse.redirect(`${appUrl}${returnTo}${sep}driveConnected=1`);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to complete Google Drive connection.";
    return NextResponse.redirect(
      `${appUrl}${returnTo}${sep}driveError=${encodeURIComponent(message)}`
    );
  }
}
