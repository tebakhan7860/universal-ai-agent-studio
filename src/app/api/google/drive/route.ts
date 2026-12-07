import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedDriveClient, listDriveItems } from "@/lib/google-drive";

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const folderId = searchParams.get("folderId") || "root";
  const query = searchParams.get("q") || "";

  try {
    const { drive, googleEmail } = await getAuthenticatedDriveClient(supabase, user.id);
    const items = await listDriveItems(drive, { folderId, query });
    return NextResponse.json({ items, googleEmail });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not list Google Drive items." },
      { status: 400 }
    );
  }
}
