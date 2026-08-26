-- Run this in Neon SQL Editor

-- Enable pgvector
CREATE EXTENSION IF NOT EXISTS vector;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMP DEFAULT NOW()
);

-- Resume chunks table (with user_id)
CREATE TABLE IF NOT EXISTS resume_chunks (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  section    TEXT NOT NULL,
  content    TEXT NOT NULL,
  embedding  VECTOR(512),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Applications table
CREATE TABLE IF NOT EXISTS applications (
  id              SERIAL PRIMARY KEY,
  user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company         TEXT NOT NULL,
  role            TEXT NOT NULL,
  jd_text         TEXT,
  status          TEXT DEFAULT 'saved',
  match_score     INT,
  matched_skills  JSONB,
  missing_skills  JSONB,
  bullets         JSONB,
  cover_letter    TEXT,
  interview_qs    JSONB,
  messages        JSONB,
  applied_at      TIMESTAMP DEFAULT NOW(),
  updated_at      TIMESTAMP DEFAULT NOW()
);
