import { pool } from '../db/pool.js';
import { generateEmbedding } from './ai.service.js';

// ══════════════════════════════════════════
// TOOL DEFINITIONS
// ══════════════════════════════════════════
export const ANALYZE_TOOLS = [
  {
    name: 'analyze_job_description',
    description: `Extract structured information from a job description.
Call this FIRST to understand what the job requires.
Returns: role, company, required skills, nice-to-have skills, experience level, responsibilities.`,
    input_schema: {
      type: 'object',
      properties: {
        jd_text: {
          type: 'string',
          description: 'The full job description text',
        },
      },
      required: ['jd_text'],
    },
  },
  {
    name: 'search_resume',
    description: `Search the user's resume for relevant experience and skills.
Call this AFTER analyzing the job description.
Use the job requirements as the search query to find matching resume content.`,
    input_schema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search query based on job requirements',
        },
        limit: {
          type: 'number',
          description: 'Number of resume chunks to return (default 5)',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'generate_analysis',
    description: `Generate final skill gap analysis comparing job requirements with resume.
Call this LAST after analyzing JD and searching resume.
Returns match score, matched skills, missing skills, learning recommendations.`,
    input_schema: {
      type: 'object',
      properties: {
        jd_requirements: {
          type: 'string',
          description: 'JSON string of extracted JD requirements',
        },
        resume_content: {
          type: 'string',
          description: 'Relevant resume sections found',
        },
      },
      required: ['jd_requirements', 'resume_content'],
    },
  },
];

// ══════════════════════════════════════════
// TOOL EXECUTOR
// ══════════════════════════════════════════
export async function executeAnalyzeTool(name, input, userId) {
  console.log(`\nTool: ${name}`);
  console.log(`   Input: ${JSON.stringify(input).substring(0, 100)}...`);

  // ── analyze_job_description ──
  if (name === 'analyze_job_description') {
    // Claude handles this — just return the input for Claude to analyze
    return {
      status: 'ready',
      jd_text: input.jd_text,
      message: 'JD received — Claude will extract requirements',
    };
  }

  // ── search_resume ──
  if (name === 'search_resume') {
    const { query, limit = 5 } = input;

    // Check if user has resume
    const countResult = await pool.query(
      'SELECT COUNT(*) FROM resume_chunks WHERE user_id = $1',
      [userId]
    );

    if (parseInt(countResult.rows[0].count) === 0) {
      return {
        found: false,
        message: 'No resume found. Please save your resume first.',
        chunks: [],
      };
    }

    // Semantic search using pgvector
    const queryEmbedding = await generateEmbedding(query);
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

    return {
      found: true,
      query,
      chunks: result.rows.map(r => ({
        section: r.section,
        content: r.content,
        similarity: parseFloat(r.similarity.toFixed(3)),
      })),
    };
  }

  // ── generate_analysis ──
  if (name === 'generate_analysis') {
    // Claude handles this analysis — return inputs for Claude to process
    return {
      status: 'ready',
      jd_requirements: input.jd_requirements,
      resume_content: input.resume_content,
      message: 'Claude will now generate the skill gap analysis',
    };
  }

  return { error: `Unknown tool: ${name}` };
}
