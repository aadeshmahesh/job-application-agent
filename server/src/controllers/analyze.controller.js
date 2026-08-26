import { asyncHandler } from '../utils/asyncHandler.js';
import { runAnalyzeAgent } from '../services/analyze.agent.js';

// ── POST /api/analyze ──
export const analyzeJob = asyncHandler(async (req, res) => {
  const userId = req.user.userId;
  const { jd } = req.body;

  if (!jd || jd.trim().length < 50) {
    return res.status(400).json({
      error: 'Job description must be at least 50 characters',
    });
  }

  console.log(`\n Analyzing JD for user: ${userId}`);
  console.log(`   JD length: ${jd.length} characters`);

  const result = await runAnalyzeAgent(jd, userId);

  res.json({
    success: result.success,
    rawAnswer: result.rawAnswer,
    analysis: result.analysis,
    toolsUsed: result.toolsUsed,
    turns: result.turns,
  });
});
