import { Router }     from 'express';
import { analyzeJob } from '../controllers/analyze.controller.js';
import { authenticate } from '../middleware/auth.js';

const analyzeRoutes = Router();

analyzeRoutes.post('/', authenticate, analyzeJob);

export default analyzeRoutes;
