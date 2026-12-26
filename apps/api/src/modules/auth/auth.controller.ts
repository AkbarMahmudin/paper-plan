import { Controller, Get } from '@nestjs/common';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';

@Controller('users')
export class AuthController {
  @Get('me')
  getCurrentUser(@Session() session: UserSession) {
    return {
      success: true,
      data: {
        user: session.user,
        session: session.session,
      },
    };
  }
}
