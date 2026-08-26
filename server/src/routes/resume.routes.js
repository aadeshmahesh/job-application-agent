import { Router }                     from 'express';
import { getResume, processResume }   from '../controllers/resume.controller.js';
import { validate }                   from '../middleware/validate.js';
import { createResumeSchema }         from '../validators/resume.validator.js';
import { authenticate }               from '../middleware/auth.js';

const resumeRouters = Router();

resumeRouters.get('/',  authenticate, getResume);
resumeRouters.post('/', authenticate, validate(createResumeSchema), processResume);

export default resumeRouters;
