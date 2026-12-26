import { BadRequestException, PipeTransform } from '@nestjs/common';
import type { z } from 'zod';

export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: z.ZodType) {}
  transform(value: unknown) {
    const r = this.schema.safeParse(value);
    if (r.success) return r.data;

    const fields: Record<string, string[]> = {};
    for (const i of r.error.issues) (fields[i.path.join('.')] ??= []).push(i.message);

    throw new BadRequestException({
      error: { code: 'VALIDATION_ERROR', message: 'Input tidak valid', fields },
    });
  }
}
