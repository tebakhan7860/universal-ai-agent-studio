import crypto from "crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  createGoogleOAuthClient,
  GOOGLE_DRIVE_SCOPES,
  isGoogleOAuthConfigured,
} from "@/lib/google-drive";
import { getAppUrl } from "@/lib/utils";

function signState(payload: string): string {
  const secret = process.env.ENCRYPTION_SECRET || process.env.GOOGLE_CLIENT_SECRET || "state-key";
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const url = new URL(request.url);
  const returnToRaw = url.searchParams.get("returnTo") || "/dashboard";
  const returnTo = returnToRaw.startsWith("/") ? returnToRaw : "/dashboard";

  if (!user) {
    return NextResponse.redirect(`${getAppUrl()}/login?redirectTo=${encodeURIComponent(returnTo)}`);
  }

  if (!isGoogleOAuthConfigured()) {
    const sep = returnTo.includes("?") ? "&" : "?";
    return NextResponse.redirect(
      `${getAppUrl()}${returnTo}${sep}driveError=${encodeURIComponent(
        "Google Drive OAuth is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env.local."
      )}`
    );
  }

  const stateObj = {
    userId: user.id,
    returnTo,
    ts: Date.now(),
  };
  const encodedPayload = Buffer.from(JSON.stringify(stateObj)).toString("base64url");
  const sig = signState(encodedPayload);
  const state = `${encodedPayload}.${sig}`;

  const oauth2Client = createGoogleOAuthClient();
  const authUrl = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: GOOGLE_DRIVE_SCOPES,
    include_granted_scopes: true,
    state,
  });

  return NextResponse.redirect(authUrl);
}
