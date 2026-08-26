# Job Application Agent — P9

Agentic AI system that analyzes job descriptions, matches against your resume, and generates tailored content.

---

## Quick Start

```bash
# Server
cd server
npm install
cp .env.example .env   # add your keys
node src/index.js      # port 3008

# Client
cd client
npm install
npm run dev            # port 5173
```

---

## Environment Variables

```
# server/.env
PORT=3008
DATABASE_URL=postgresql://xxx
JWT_SECRET=your-secret
ANTHROPIC_API_KEY=sk-ant-xxx
VOYAGE_API_KEY=pa-xxx
```

---

## DB Setup

Run `server/schema.sql` in Neon SQL Editor before starting.

---

## Resume Flow

```
User pastes resume
        ↓
POST /api/resume
        ↓
Claude splits into sections (experience, skills, projects, education)
        ↓
Voyage AI embeds each section (voyage-3-lite, 512 dimensions)
        ↓
Saved to resume_chunks table with pgvector
        ↓
Used for semantic search when matching job descriptions ✅
```

---

## API Endpoints

```
POST /api/users/register  → register
POST /api/users/login     → login (returns JWT)
GET  /api/resume          → get saved resume
POST /api/resume          → save + embed resume
GET  /api/status          → health check
```

---

## Note on Voyage AI Rate Limits

Free tier = 3 requests/minute. Bottleneck handles this automatically (20s delay between calls). Add payment method at dashboard.voyageai.com to remove limit — free 200M tokens still apply.

---

## Stack

```
Node.js + Express   → server
Anthropic Claude    → resume splitting
Voyage AI           → embeddings
Neon Postgres       → database
pgvector            → vector search
React + Vite        → client
JWT + bcrypt        → auth
Zod                 → validation
Bottleneck          → rate limiting
```
