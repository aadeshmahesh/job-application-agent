import { pool }                                    from '../db/pool.js';
import { splitResumeIntoSections, embedSections } from './ai.service.js';

// ══════════════════════════════════════════
// SAVE RESUME — Split → Embed → Store
// ══════════════════════════════════════════
export async function saveResume(userId, resumeText) {
  console.log(`\n📄 Processing resume for user: ${userId}`);

  // Step 1: Split resume into sections using Claude
  console.log('🤖 Splitting resume with Claude...');
  const sections = await splitResumeIntoSections(resumeText);
  console.log(`✅ Got ${sections.length} sections:`, sections.map(s => s.section));

  // Step 2: Generate embeddings for each section
  console.log('🧠 Generating embeddings with Voyage AI...');
  const sectionsWithEmbeddings = await embedSections(sections);
  console.log('✅ Embeddings generated');

  // Step 3: Clear old resume chunks for this user
  await pool.query(
    'DELETE FROM resume_chunks WHERE user_id = $1',
    [userId]
  );
  console.log('🗑️  Old resume chunks cleared');

  // Step 4: Save new chunks to DB
  for (const section of sectionsWithEmbeddings) {
    const embeddingStr = JSON.stringify(section.embedding);
    await pool.query(
      `INSERT INTO resume_chunks (user_id, section, content, embedding)
       VALUES ($1, $2, $3, $4::vector)`,
      [userId, section.section, section.content, embeddingStr]
    );
  }
  console.log(`✅ Saved ${sectionsWithEmbeddings.length} chunks to DB`);

  return {
    chunksCreated: sectionsWithEmbeddings.length,
    sections:      sectionsWithEmbeddings.map(s => s.section),
  };
}

// ══════════════════════════════════════════
// FETCH RESUME — Get all chunks for user
// ══════════════════════════════════════════
export async function fetchResume(userId) {
  const result = await pool.query(
    `SELECT section, content, created_at
     FROM resume_chunks
     WHERE user_id = $1
     ORDER BY id ASC`,
    [userId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  // Reconstruct resume text from chunks
  const resume = result.rows
    .map(row => `## ${row.section}\n${row.content}`)
    .join('\n\n');

  return {
    resume,
    sections: result.rows.map(r => r.section),
    chunksCount: result.rows.length,
  };
}

// ══════════════════════════════════════════
// SEARCH RESUME — Semantic search
// ══════════════════════════════════════════
export async function searchResume(userId, queryEmbedding, limit = 3) {
  const embeddingStr = JSON.stringify(queryEmbedding);

  const result = await pool.query(
    `SELECT section, content,
            1 - (embedding <=> $1::vector) AS similarity
     FROM resume_chunks
     WHERE user_id = $2
     ORDER BY embedding <=> $1::vector
     LIMIT $3`,
    [embeddingStr, userId, limit]
  );

  return result.rows;
}
