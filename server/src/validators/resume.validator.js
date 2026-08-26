import { z } from 'zod';

export const createResumeSchema = z.object({
  resume: z.string().min(50, 'Resume must be at least 50 characters'),
});
