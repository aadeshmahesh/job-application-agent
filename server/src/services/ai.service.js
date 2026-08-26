import Anthropic         from '@anthropic-ai/sdk';
import { VoyageAIClient } from 'voyageai';
import Bottleneck        from 'bottleneck';
import { config }        from '../config/env.js';

// ── Clients ──
const anthropic = new Anthropic({ apiKey: config.anthropicApiKey });
const voyage    = new VoyageAIClient({ apiKey: config.voyageApiKey });

// ── Rate limiter for Anthropic ──
const anthropicLimiter = new Bottleneck({ maxConcurrent: 3, minTime: 200 });

// ── Rate limiter for Voyage AI (3 RPM = 1 per 20 seconds) ──
const voyageLimiter = new Bottleneck({ maxConcurrent: 1, minTime: 20000 });

// ══════════════════════════════════════════
// SPLIT RESUME INTO SECTIONS USING CLAUDE
// ══════════════════════════════════════════
export async function splitResumeIntoSections(resumeText) {
  const response = await anthropicLimiter.schedule(() =>
    anthropic.messages.create({
      model:       'claude-sonnet-4-6',
      max_tokens:  2000,
      temperature: 0,
      system: `You are a resume parser.
Split the resume into logical sections.
Return ONLY a valid JSON array — no explanation, no markdown, no code blocks.
Each item must have exactly two fields: "section" and "content".

Example output format:
[
  {"section": "experience", "content": "...experience text..."},
  {"section": "skills", "content": "...skills text..."},
  {"section": "projects", "content": "...projects text..."},
  {"section": "education", "content": "...education text..."}
]

Common sections to look for:
- experience (work history, employment)
- skills (technical skills, tools, technologies)
- projects (personal projects, portfolio)
- education (degrees, certifications)
- summary (professional summary, objective)
- achievements (key achievements, accomplishments)

If a section does not exist skip it.
Always return valid JSON array only.`,
      messages: [{
        role:    'user',
        content: `Split this resume into sections:\n\n${resumeText}`,
      }],
    })
  );

  const text = response.content
    .filter(b => b.type === 'text')
    .map(b => b.text)
    .join('');

  try {
    const clean    = text.replace(/```json|```/g, '').trim();
    const sections = JSON.parse(clean);

    if (!Array.isArray(sections)) {
      throw new Error('Claude did not return an array');
    }

    return sections.filter(s =>
      s.section &&
      s.content &&
      s.content.trim().length > 10
    );
  } catch (err) {
    console.error('Failed to parse Claude response:', text);
    throw new Error('Failed to parse resume sections from Claude');
  }
}

// ══════════════════════════════════════════
// GENERATE EMBEDDING — with rate limiting
// ══════════════════════════════════════════
export async function generateEmbedding(text) {
  const response = await voyageLimiter.schedule(async () => {
    console.log(`  🧠 Embedding: "${text.substring(0, 40)}..."`);
    return voyage.embed({
      input: [text],
      model: 'voyage-3-lite',
    });
  });

  return response.data[0].embedding;
}

// ══════════════════════════════════════════
// EMBED SECTIONS — sequential with delay
// ══════════════════════════════════════════
export async function embedSections(sections) {
  console.log(`\n⏳ Embedding ${sections.length} sections sequentially`);
  console.log(`   Rate limit: 3 RPM → ~20s between calls`);
  console.log(`   Estimated time: ~${sections.length * 20}s\n`);

  const embedded = [];

  for (const section of sections) {
    const embedding = await generateEmbedding(
      `${section.section}: ${section.content}`
    );
    embedded.push({ ...section, embedding });
    console.log(`  ✅ Embedded: ${section.section}`);
  }

  return embedded;
}
