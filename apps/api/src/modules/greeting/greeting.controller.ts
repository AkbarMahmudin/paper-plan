import { Controller, Get, Query } from '@nestjs/common';
import {
  endpoints,
  // type ApiResponse,
  type Greeting,
  type GreetingQuery,
  greetingQuerySchema,
  ResponseOf,
} from '@repo/shared-types';

import { GreetingService } from './greeting.service.js';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe.js';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';

@AllowAnonymous()
@Controller('greetings')
export class GreetingController {
  constructor(private readonly greetingService: GreetingService) {}

  /** GET /api/greeting?name=Budi */
  @Get()
  async getGreeting(
    @Query(new ZodValidationPipe(endpoints['greeting'].query)) query: GreetingQuery,
  ): Promise<ResponseOf<'greeting'>> {
    const data = await this.greetingService.getGreeting(query);

    return { data };
  }
}
