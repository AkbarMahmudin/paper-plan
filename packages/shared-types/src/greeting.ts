import { z } from 'zod';

export const greetingQuerySchema = z.object({
  name: z.string().trim().min(1, 'Nama tidak boleh kosong').max(50).optional(),
});

export const greetingSchema = z.object({
  message: z.string(),
  timestamp: z.iso.datetime(),
});

export type GreetingQuery = z.infer<typeof greetingQuerySchema>;
export type Greeting = z.infer<typeof greetingSchema>;
