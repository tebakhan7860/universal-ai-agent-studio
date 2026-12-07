import { google, type drive_v3 } from "googleapis";
import type { SupabaseClient } from "@supabase/supabase-js";
import { decryptSecret, encryptSecret } from "./crypto";
import { getAppUrl } from "./utils";
import type { DriveItem } from "./types";

export const GOOGLE_DRIVE_SCOPES = [
  "https://www.googleapis.com/auth/drive.readonly",
  "https://www.googleapis.com/auth/userinfo.email",
];

export const DRIVE_MIME = {
  FOLDER: "application/vnd.google-apps.folder",
  DOC: "application/vnd.google-apps.document",
  SHEET: "application/vnd.google-apps.spreadsheet",
  SLIDES: "application/vnd.google-apps.presentation",
  PDF: "application/pdf",
};

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET &&
      !process.env.GOOGLE_CLIENT_ID.includes("your-google-oauth-client-id")
  );
}

export function createGoogleOAuthClient() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error(
      "Google OAuth credentials are missing. Configure GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local."
    );
  }

  const redirectUri = `${getAppUrl()}/api/google/callback`;
  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

export function classifyDriveItemType(mimeType: string | null | undefined): DriveItem["itemType"] {
  if (!mimeType) return "file";
  if (mimeType === DRIVE_MIME.FOLDER) return "folder";
  if (mimeType === DRIVE_MIME.DOC) return "document";
  if (mimeType === DRIVE_MIME.SHEET) return "spreadsheet";
  if (mimeType === DRIVE_MIME.PDF) return "pdf";
  if (mimeType.startsWith("text/") || mimeType === "application/json") return "text";
  return "file";
}

export async function getAuthenticatedDriveClient(
  supabase: SupabaseClient,
  userId: string
): Promise<{
  drive: drive_v3.Drive;
  googleEmail: string | null;
}> {
  const { data: tokenRow, error } = await supabase
    .from("google_oauth_tokens")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (error || !tokenRow) {
    throw new Error(
      "Google Drive is not connected yet. Click 'Connect Your Memory' to link your Google Drive account."
    );
  }

  const oauth2Client = createGoogleOAuthClient();
  const accessToken = decryptSecret(tokenRow.access_token_encrypted);
  const refreshToken = tokenRow.refresh_token_encrypted
    ? decryptSecret(tokenRow.refresh_token_encrypted)
    : undefined;

  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
    expiry_date: tokenRow.token_expiry ? new Date(tokenRow.token_expiry).getTime() : undefined,
  });

  // Proactively refresh access token if expired or expiring within 2 minutes
  const expiryMs = tokenRow.token_expiry ? new Date(tokenRow.token_expiry).getTime() : 0;
  if (refreshToken && (!expiryMs || expiryMs < Date.now() + 120_000)) {
    const { credentials } = await oauth2Client.refreshAccessToken();
    oauth2Client.setCredentials(credentials);

    if (credentials.access_token) {
      await supabase
        .from("google_oauth_tokens")
        .update({
          access_token_encrypted: encryptSecret(credentials.access_token),
          ...(credentials.refresh_token
            ? { refresh_token_encrypted: encryptSecret(credentials.refresh_token) }
            : {}),
          token_expiry: credentials.expiry_date
            ? new Date(credentials.expiry_date).toISOString()
            : null,
        })
        .eq("user_id", userId);
    }
  }

  const drive = google.drive({ version: "v3", auth: oauth2Client });
  return { drive, googleEmail: tokenRow.google_email ?? null };
}

export async function listDriveItems(
  drive: drive_v3.Drive,
  options: { folderId?: string; query?: string }
): Promise<DriveItem[]> {
  const supportedMimes = [
    `mimeType = '${DRIVE_MIME.FOLDER}'`,
    `mimeType = '${DRIVE_MIME.DOC}'`,
    `mimeType = '${DRIVE_MIME.SHEET}'`,
    `mimeType = '${DRIVE_MIME.SLIDES}'`,
    `mimeType = '${DRIVE_MIME.PDF}'`,
    `mimeType = 'text/plain'`,
    `mimeType = 'text/markdown'`,
    `mimeType = 'text/csv'`,
    `mimeType = 'application/json'`,
  ].join(" or ");

  const filters: string[] = ["trashed = false", `(${supportedMimes})`];

  if (options.query && options.query.trim().length > 0) {
    const escaped = options.query.trim().replace(/'/g, "\\'");
    filters.push(`name contains '${escaped}'`);
  } else if (options.folderId && options.folderId !== "root") {
    const escapedFolder = options.folderId.replace(/'/g, "\\'");
    filters.push(`'${escapedFolder}' in parents`);
  } else {
    filters.push(`'root' in parents`);
  }

  const response = await drive.files.list({
    q: filters.join(" and "),
    fields: "files(id, name, mimeType, webViewLink, modifiedTime, size)",
    orderBy: "folder,modifiedTime desc",
    pageSize: 60,
    includeItemsFromAllDrives: true,
    supportsAllDrives: true,
  });

  const files = response.data.files ?? [];
  return files
    .filter((f): f is drive_v3.Schema$File & { id: string; name: string } => Boolean(f.id && f.name))
    .map((f) => ({
      id: f.id,
      name: f.name,
      mimeType: f.mimeType ?? "application/octet-stream",
      itemType: classifyDriveItemType(f.mimeType),
      webViewLink: f.webViewLink ?? null,
      modifiedTime: f.modifiedTime ?? null,
      size: f.size ?? null,
    }));
}

export interface ExtractedDriveDocument {
  fileId: string;
  fileName: string;
  mimeType: string;
  webViewLink: string | null;
  text: string;
}

/**
 * Formats CSV content from Google Sheets into readable row records so RAG
 * retrieval accurately connects headers with cell values.
 */
function formatCsvForRag(csv: string, sheetName: string): string {
  const lines = csv
    .replace(/\r\n/g, "\n")
    .split("\n")
    .filter((l) => l.trim().length > 0);

  if (lines.length === 0) return "";
  const parseCsvRow = (row: string): string[] => {
    const cells: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      if (ch === '"') {
        if (inQuotes && row[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === "," && !inQuotes) {
        cells.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  };

  const headers = parseCsvRow(lines[0]);
  if (lines.length === 1) {
    return `Spreadsheet "${sheetName}" Columns: ${headers.join(", ")}`;
  }

  const formattedRows: string[] = [`Spreadsheet: ${sheetName}`];
  for (let r = 1; r < lines.length; r++) {
    const cols = parseCsvRow(lines[r]);
    const pairs = cols
      .map((val, idx) => {
        if (!val) return null;
        const header = headers[idx] || `Column ${idx + 1}`;
        return `${header}: ${val}`;
      })
      .filter(Boolean);

    if (pairs.length > 0) {
      formattedRows.push(`Row ${r} — ${pairs.join(" | ")}`);
    }
  }

  return formattedRows.join("\n");
}

/**
 * Lightweight readable-text extractor for uncompressed/text PDF streams without
 * requiring native binaries on serverless Free Tier runtimes.
 */
function extractBasicPdfText(buffer: Buffer): string {
  const raw = buffer.toString("latin1");
  const matches: string[] = [];
  const tjRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*Tj/g;
  let m: RegExpExecArray | null;
  while ((m = tjRegex.exec(raw)) !== null) {
    const cleaned = m[1]
      .replace(/\\n/g, "\n")
      .replace(/\\r/g, " ")
      .replace(/\\t/g, " ")
      .replace(/\\\(/g, "(")
      .replace(/\\\)/g, ")")
      .replace(/\\\\/g, "\\");
    if (cleaned.trim()) matches.push(cleaned);
  }
  const text = matches.join(" ").replace(/\s+/g, " ").trim();
  return text;
}

async function extractSingleFileText(
  drive: drive_v3.Drive,
  file: { id: string; name: string; mimeType: string; webViewLink?: string | null }
): Promise<ExtractedDriveDocument | null> {
  const { id, name, mimeType, webViewLink } = file;

  if (mimeType === DRIVE_MIME.DOC || mimeType === DRIVE_MIME.SLIDES) {
    const res = await drive.files.export(
      { fileId: id, mimeType: "text/plain" },
      { responseType: "text" }
    );
    const text = typeof res.data === "string" ? res.data : String(res.data ?? "");
    return { fileId: id, fileName: name, mimeType, webViewLink: webViewLink ?? null, text };
  }

  if (mimeType === DRIVE_MIME.SHEET) {
    const res = await drive.files.export(
      { fileId: id, mimeType: "text/csv" },
      { responseType: "text" }
    );
    const csv = typeof res.data === "string" ? res.data : String(res.data ?? "");
    const text = formatCsvForRag(csv, name);
    return { fileId: id, fileName: name, mimeType, webViewLink: webViewLink ?? null, text };
  }

  if (mimeType.startsWith("text/") || mimeType === "application/json") {
    const res = await drive.files.get(
      { fileId: id, alt: "media", supportsAllDrives: true },
      { responseType: "text" }
    );
    const raw = typeof res.data === "string" ? res.data : JSON.stringify(res.data ?? "");
    const text = mimeType === "text/csv" ? formatCsvForRag(raw, name) : raw;
    return { fileId: id, fileName: name, mimeType, webViewLink: webViewLink ?? null, text };
  }

  if (mimeType === DRIVE_MIME.PDF) {
    const res = await drive.files.get(
      { fileId: id, alt: "media", supportsAllDrives: true },
      { responseType: "arraybuffer" }
    );
    const buffer = Buffer.from(res.data as ArrayBuffer);
    const text = extractBasicPdfText(buffer);
    if (!text) return null;
    return { fileId: id, fileName: name, mimeType, webViewLink: webViewLink ?? null, text };
  }

  return null;
}

/**
 * Extracts text from either a single Google Drive file or recursively from a connected folder
 * (capped at 25 files / depth 3 to stay fast and reliable on serverless free tiers).
 */
export async function extractDocumentsFromDriveItem(
  drive: drive_v3.Drive,
  driveItemId: string,
  maxFiles = 25
): Promise<ExtractedDriveDocument[]> {
  const metaRes = await drive.files.get({
    fileId: driveItemId,
    fields: "id, name, mimeType, webViewLink",
    supportsAllDrives: true,
  });

  const root = metaRes.data;
  if (!root.id || !root.name || !root.mimeType) {
    throw new Error("Could not read metadata for the selected Google Drive item.");
  }

  if (root.mimeType !== DRIVE_MIME.FOLDER) {
    const doc = await extractSingleFileText(drive, {
      id: root.id,
      name: root.name,
      mimeType: root.mimeType,
      webViewLink: root.webViewLink,
    });
    return doc && doc.text.trim().length > 0 ? [doc] : [];
  }

  const collected: ExtractedDriveDocument[] = [];
  const queue: Array<{ folderId: string; depth: number }> = [{ folderId: root.id, depth: 0 }];

  while (queue.length > 0 && collected.length < maxFiles) {
    const current = queue.shift()!;
    const escapedId = current.folderId.replace(/'/g, "\\'");
    const listRes = await drive.files.list({
      q: `'${escapedId}' in parents and trashed = false`,
      fields: "files(id, name, mimeType, webViewLink)",
      pageSize: 50,
      includeItemsFromAllDrives: true,
      supportsAllDrives: true,
    });

    for (const child of listRes.data.files ?? []) {
      if (collected.length >= maxFiles) break;
      if (!child.id || !child.name || !child.mimeType) continue;

      if (child.mimeType === DRIVE_MIME.FOLDER) {
        if (current.depth < 2) {
          queue.push({ folderId: child.id, depth: current.depth + 1 });
        }
        continue;
      }

      try {
        const doc = await extractSingleFileText(drive, {
          id: child.id,
          name: child.name,
          mimeType: child.mimeType,
          webViewLink: child.webViewLink,
        });
        if (doc && doc.text.trim().length > 0) {
          collected.push(doc);
        }
      } catch {
        // Skip unreadable binary files while continuing folder ingestion
      }
    }
  }

  return collected;
}
