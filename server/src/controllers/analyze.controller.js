import { asyncHandler } from '../utils/asyncHandler.js';
import { runAnalyzeAgent } from '../services/analyze.agent.js';
import { saveApplication } from '../services/applications.service.js';

// POST /api/analyze
export const analyzeJob = asyncHandler(async (req, res) => {
  const userId = req.user.userId;
  const { jd } = req.body;

  if (!jd || jd.trim().length < 50) {
    return res.status(400).json({ error: 'Job description must be at least 50 characters' });
  }

  console.log(`\nAnalyzing JD for user: ${userId}`);

  const result = await runAnalyzeAgent(jd, userId);

  // Auto-save application
  let savedApp = null;
  if (result.success && result.analysis) {
    try {
      const a = result.analysis;
      savedApp = await saveApplication(userId, {
        company: a.company || 'Unknown Company',
        role: a.role || 'Unknown Role',
        jdText: jd,
        matchScore: a.matchScore || 0,
        matchedSkills: a.matchedSkills || [],
        missingSkills: a.missingSkills || [],
      });
      console.log(`Auto-saved application: ${savedApp.id}`);
    } catch (err) {
      console.error('Auto-save failed:', err.message);
    }
  }

  res.json({
    success: result.success,
    rawAnswer: result.rawAnswer,
    analysis: result.analysis,
    toolsUsed: result.toolsUsed,
    turns: result.turns,
    applicationId: savedApp?.id || null,
  });
});
