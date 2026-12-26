import { z } from 'zod';
import { Id } from './common.js';

export const LoginBody = z.object({ email: z.email(), password: z.string().min(8).max(128) });
export const User = z.object({ id: Id, email: z.email(), name: z.string() });

export type LoginBody = z.infer<typeof LoginBody>;
export type User = z.infer<typeof User>;
