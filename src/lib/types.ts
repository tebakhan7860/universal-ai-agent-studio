export type DepartmentId =
  | "Sales"
  | "CX Support"
  | "HR"
  | "Operations"
  | "Finance"
  | "Legal"
  | "Marketing"
  | "Custom";

export type ModelProvider = "gemini" | "groq" | "openai" | "openai_compatible";
export type EmbeddingProvider = "gemini" | "openai";
export type DatabaseType = "supabase_default" | "custom_postgres";

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  company_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ModelConnection {
  id: string;
  user_id: string;
  label: string;
  provider: ModelProvider;
  model_name: string;
  base_url: string | null;
  api_key_last4: string | null;
  embedding_provider: EmbeddingProvider;
  embedding_model: string;
  has_embedding_key?: boolean;
  created_at: string;
  updated_at: string;
}

export interface DatabaseConnection {
  id: string;
  user_id: string;
  label: string;
  db_type: DatabaseType;
  ssl_mode: string;
  vector_table_name: string;
  last_verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Agent {
  id: string;
  user_id: string;
  name: string;
  department: DepartmentId | string;
  role_summary: string | null;
  system_instructions: string;
  rules: string | null;
  tone_warmth: number;
  tone_conciseness: number;
  tone_politeness: number;
  enforce_grounding: boolean;
  show_citations: boolean;
  model_connection_id: string | null;
  database_connection_id: string | null;
  status: "active" | "draft" | "paused";
  created_at: string;
  updated_at: string;
  model_connection?: ModelConnection | null;
  database_connection?: DatabaseConnection | null;
  memory_sources?: MemorySource[];
}

export interface MemorySource {
  id: string;
  user_id: string;
  agent_id: string;
  provider: string;
  drive_item_id: string;
  drive_item_name: string;
  drive_item_type: "folder" | "document" | "spreadsheet" | "pdf" | "text" | "file";
  mime_type: string | null;
  web_view_link: string | null;
  sync_status: "pending" | "syncing" | "synced" | "error";
  sync_error: string | null;
  file_count: number;
  chunk_count: number;
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Citation {
  index: number;
  sourceFileId: string;
  sourceFileName: string;
  sourceFileUrl: string | null;
  chunkIndex: number;
  similarity: number;
  excerpt: string;
}

export interface ChatMessage {
  id: string;
  user_id: string;
  agent_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  citations: Citation[];
  model_used: string | null;
  created_at: string;
}

export interface DriveItem {
  id: string;
  name: string;
  mimeType: string;
  itemType: "folder" | "document" | "spreadsheet" | "pdf" | "text" | "file";
  webViewLink: string | null;
  modifiedTime: string | null;
  size: string | null;
}

export interface RetrievedChunk {
  id: string;
  memory_source_id: string;
  source_file_id: string;
  source_file_name: string;
  source_file_url: string | null;
  chunk_index: number;
  content: string;
  metadata: Record<string, unknown>;
  similarity: number;
}

export type LeadStage =
  | "New"
  | "Contacted"
  | "Replied"
  | "Hot Lead"
  | "Follow-Up"
  | "Converted";

export interface LeadMessage {
  id: string;
  lead_id: string;
  user_id: string;
  direction: "outbound" | "inbound";
  channel: string;
  content: string;
  status: string;
  agent_id: string | null;
  created_at: string;
}

export interface Lead {
  id: string;
  user_id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  company: string | null;
  requirement: string | null;
  source: string;
  stage: LeadStage;
  ai_paused: boolean;
  follow_up_at: string | null;
  last_contacted_at: string | null;
  assigned_agent_id: string | null;
  created_at: string;
  updated_at: string;
  lead_messages?: LeadMessage[];
}
