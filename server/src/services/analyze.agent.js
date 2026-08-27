import Anthropic from '@anthropic-ai/sdk';
import Bottleneck from 'bottleneck';
import { config } from '../config/env.js';
import { ANALYZE_TOOLS, executeAnalyzeTool } from './analyze.tools.js';

const anthropic = new Anthropic({ apiKey: config.anthropicApiKey });
const limiter = new Bottleneck({ maxConcurrent: 3, minTime: 200 });

const SYSTEM_PROMPT = `You are a career advisor and skill gap analyzer.

Analyze job descriptions against user resumes and provide honest, actionable feedback.

ALWAYS follow this exact sequence:
1. Call analyze_job_description with the JD text
2. Call search_resume with key job requirements as query
3. Call generate_analysis with the findings

After all tool calls return ONLY a JSON object:
{
  "company": "<company name from JD or Unknown>",
  "role": "<job title from JD>",
  "matchScore": <number 0-100>,
  "summary": "<2-3 sentence overall assessment>",
  "matchedSkills": ["skill1", "skill2"],
  "missingSkills": ["skill1", "skill2"],
  "skillsToImprove": ["skill1", "skill2"],
  "recommendations": [
    "Learn X via Y resource",
    "Build a project using Z"
  ],
  "assessment": "<honest detailed paragraph about fit>"
}

Be specific and honest. Use real skill names.
Return ONLY the JSON — no text before or after.`;

export async function runAnalyzeAgent(jdText, userId) {
  const messages = [{
    role: 'user',
    content: `Analyze this job description against my resume:\n\n${jdText}`,
  }];

  let turn = 0;
  const MAX = 10;
  const toolsUsed = [];

  console.log('\n' + '═'.repeat(60));
  console.log('Job Analysis Agent Starting');
  console.log('═'.repeat(60));

  while (turn < MAX) {
    turn++;
    console.log(`\nTurn ${turn}`);

    const response = await limiter.schedule(() =>
      anthropic.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 4000,
        system: SYSTEM_PROMPT,
        tools: ANALYZE_TOOLS,
        messages,
      })
    );

    console.log(`   stop_reason: ${response.stop_reason}`);
    messages.push({ role: 'assistant', content: response.content });

    if (response.stop_reason === 'end_turn') {
      const answer = response.content
        .filter(b => b.type === 'text')
        .map(b => b.text)
        .join('');

      console.log('Analysis complete');

      let analysis = null;
      try {
        const clean = answer.replace(/```json|```/g, '').trim();
        const jsonMatch = clean.match(/\{[\s\S]*\}/);
        if (jsonMatch) analysis = JSON.parse(jsonMatch[0]);
      } catch {
        analysis = null;
      }

      return { success: true, rawAnswer: answer, analysis, toolsUsed, turns: turn };
    }

    const toolCalls = response.content.filter(b => b.type === 'tool_use');
    if (toolCalls.length === 0) break;

    console.log(`   Tools: ${toolCalls.map(t => t.name).join(', ')}`);

    const toolResults = await Promise.all(
      toolCalls.map(async (toolCall) => {
        toolsUsed.push(toolCall.name);
        const result = await executeAnalyzeTool(toolCall.name, toolCall.input, userId);
        return {
          type: 'tool_result',
          tool_use_id: toolCall.id,
          content: JSON.stringify(result),
        };
      })
    );

    messages.push({ role: 'user', content: toolResults });
  }

  return {
    success: false,
    rawAnswer: 'Analysis could not be completed. Please try again.',
    analysis: null,
    toolsUsed,
    turns: turn,
  };
}
