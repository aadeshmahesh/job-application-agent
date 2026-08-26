import { z } from 'zod';

export const registerUserSchema = z.object({
    name: z.string({ error: 'Name is required' }).min(1, 'Name is required'),
    email: z.string({ error: 'Email is required' }).email('Invalid email format'),
    password: z
        .string({ error: 'Password is required' })
        .min(6, 'Password must be at least 6 characters'),
});

export const loginUserSchema = z.object({
    email: z.string({ error: 'Email is required' }).email('Invalid email format'),
    password: z.string({ error: 'Password is required' }).min(1, 'Password is required'),
});