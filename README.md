# AgentStudio — Universal BYOK + RAG AI Agent Studio

A complete, production-ready, **100% Free-Tier** full-stack SaaS web application that enables businesses and individuals to create, customize, and deploy department-specific AI agents grounded in their own Google Drive memory—communicating in a natural, human-like, polite, and authentic tone.

---

## Key Capabilities

- **Department-Wise AI Agent Builder:** Pre-tuned blueprints for **Sales, CX Support, HR, Operations, Finance, Legal, Marketing, and Custom** teams with customizable agent names, skills, and escalation guardrails.
- **Connect Your Memory (Google Drive RAG):** Real Google OAuth 2.0 integration to browse and attach specific Google Drive folders, Google Docs, Google Sheets, Slides, PDFs, and text files per agent. Includes automated text extraction, overlap-aware chunking, 768-dim vector embeddings, and one-click re-syncing.
- **Bring Your Own AI Model (BYOM):** Connect **Google Gemini Free Tier** (`@google/genai` Interactions API), **Groq Cloud Free Tier**, **OpenAI**, or any **OpenAI-compatible endpoint** (OpenRouter, Mistral, Together, Ollama). All API keys are encrypted at rest with **AES-256-GCM**.
- **Default Free-Tier Vector DB or BYOD PostgreSQL:** Runs out of the box on **Supabase Free Tier (`pgvector` + HNSW index)**, or lets users connect their own PostgreSQL URI with automatic `pgvector` table bootstrapping.
- **Conversational Style & Authenticity Engine:** Tunable **Warmth**, **Conciseness**, and **Politeness & Empathy** controls paired with mandatory grounding guardrails (zero fabrication) and unobtrusive clickable source citations (`[Source: Document Name]`).
- **Live Agent Playground:** Real-time SSE token streaming with expandable similarity-scored document excerpts, inline skills/tone editing, and live memory re-syncing without leaving the page.
- **Strict Multi-Tenant Isolation:** Real Supabase Auth (Email + Password & Google Sign-In) with PostgreSQL Row-Level Security (RLS) across all 8 tables.

---

## 100% Free-Tier Tech Stack

| Layer | Service | Cost |
|---|---|---|
| Full-Stack Framework | Next.js 16 App Router + TypeScript + Tailwind CSS v4 | Free |
| Auth & Vector Database | Supabase Free Tier (Auth + PostgreSQL + `pgvector`) | \$0 / month |
| Drive RAG Memory | Google Cloud OAuth 2.0 + Google Drive API | \$0 / month |
| LLM & Embeddings | Google Gemini API Free Tier (`gemini-4-hydrogen`, `gemini-embedding-001`) or Groq Free Tier | \$0 / month |
| Hosting & Live Preview | Vercel Free Hobby Tier (or Render Free Tier) | \$0 / month |

---

## Step-by-Step Setup Guide (Zero Billing Required)

### 1. Clone & Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase Free Tier

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard, paste the entire contents of [`supabase/schema.sql`](./supabase/schema.sql), and click **Run**.
   - This enables `pgvector`, creates all tables (`profiles`, `google_oauth_tokens`, `model_connections`, `database_connections`, `agents`, `memory_sources`, `memory_chunks`, `chat_messages`), sets up HNSW vector indexing, attaches Row-Level Security policies, and creates the `match_memory_chunks` RPC function.
3. In **Authentication -> URL Configuration**:
   - Set **Site URL** to `http://localhost:3000` (or your Vercel URL in production).
   - Add Redirect URL: `http://localhost:3000/auth/callback` (and `https://your-app.vercel.app/auth/callback`).
4. *(Optional)* To enable **Google Sign-In** on `/login` and `/signup`, enable the Google provider under **Authentication -> Providers -> Google** in Supabase.

### 3. Set Up Google Cloud OAuth 2.0 (for "Connect Your Memory")

1. Go to [Google Cloud Console](https://console.cloud.google.com) and create a free project (no billing account required).
2. Navigate to **APIs & Services -> Library** and enable:
   - **Google Drive API**
3. Navigate to **APIs & Services -> OAuth consent screen**:
   - Choose **External**, fill in app name, and add your Google account under **Test users**.
   - Add scope: `https://www.googleapis.com/auth/drive.readonly` and `userinfo.email`.
4. Navigate to **APIs & Services -> Credentials -> Create Credentials -> OAuth Client ID (Web application)**:
   - Add Authorized Redirect URIs:
     - `http://localhost:3000/api/google/callback`
     - `https://your-app.vercel.app/api/google/callback` (for production)
5. Copy the **Client ID** and **Client Secret**.

### 4. Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Generate a strong 64-character encryption secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Fill in `.env.local`:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
ENCRYPTION_SECRET=your-generated-64-char-hex-secret
GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-oauth-client-secret
GEMINI_EMBEDDING_FALLBACK_KEY=
```

### 5. Run Locally

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000), create an account, click **Create Your First AI Agent**, paste your free Gemini API key (from [aistudio.google.com/apikey](https://aistudio.google.com/apikey)) or Groq API key (from [console.groq.com](https://console.groq.com)), connect a Google Drive folder, and test in the Live Playground.

---

## Deploy Free Live Preview on Vercel

1. Push this repository to GitHub (`.env*` files are automatically excluded by `.gitignore`).
2. Import the GitHub repository on [vercel.com/new](https://vercel.com/new) (Hobby Free Tier).
3. Add the environment variables from `.env.example` in Vercel Project Settings, setting `NEXT_PUBLIC_APP_URL=https://your-project.vercel.app`.
4. Add `https://your-project.vercel.app/auth/callback` to Supabase Auth Redirect URLs and `https://your-project.vercel.app/api/google/callback` to Google Cloud OAuth Redirect URIs.
5. Deploy! `vercel.json` is pre-configured with 60-second serverless function timeouts for RAG sync and streaming chat routes.
