import { asyncHandler } from '../utils/asyncHandler.js';
import {
  saveApplication,
  listApplications,
  updateApplicationStatus,
} from '../services/applications.service.js';

// GET /api/applications
export const getApplications = asyncHandler(async (req, res) => {
  const userId = req.user.userId;
  const { status } = req.query;
  const apps = await listApplications(userId, status || null);
  res.json({ applications: apps, count: apps.length });
});

// POST /api/applications
export const createApplication = asyncHandler(async (req, res) => {
  const userId = req.user.userId;
  const app    = await saveApplication(userId, req.body);
  res.status(201).json({ message: 'Application saved', application: app });
});

// PATCH /api/applications/:id/status
export const patchStatus = asyncHandler(async (req, res) => {
  const userId = req.user.userId;
  const { id } = req.params;
  const { status } = req.body;

  const VALID = ['saved','applied','interviewing','offer','rejected'];
  if (!VALID.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be: ${VALID.join(', ')}` });
  }

  const app = await updateApplicationStatus(userId, id, status);
  if (!app) return res.status(404).json({ error: 'Application not found' });
  res.json({ message: 'Status updated', application: app });
});
