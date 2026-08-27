import { Router }                                    from 'express';
import { getApplications, createApplication, patchStatus } from '../controllers/applications.controller.js';
import { authenticate }                              from '../middleware/auth.js';

const applicationsRoutes = Router();

applicationsRoutes.get('/',           authenticate, getApplications);
applicationsRoutes.post('/',          authenticate, createApplication);
applicationsRoutes.patch('/:id/status', authenticate, patchStatus);

export default applicationsRoutes;
