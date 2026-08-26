import { fetchResume, saveResume } from '../services/resume.service.js';
import { asyncHandler }            from '../utils/asyncHandler.js';

// ── GET /api/resume ──
const getResume = asyncHandler(async (req, res) => {
  const userId = req.user.userId;
  const resume = await fetchResume(userId);

  if (!resume) {
    return res.json({ resume: '', sections: [], chunksCount: 0 });
  }

  res.json(resume);
});

// ── POST /api/resume ──
const processResume = asyncHandler(async (req, res) => {
  const userId    = req.user.userId;
  const { resume } = req.body;

  const result = await saveResume(userId, resume);

  res.json({
    message:       'Resume saved and embedded successfully',
    chunksCreated: result.chunksCreated,
    sections:      result.sections,
  });
});

export { getResume, processResume };
