import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/jwt.strategy';
import { UserProfileResponse, UsersService } from './users.service';

interface RequestWithUser {
  user: AuthenticatedUser;
}

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  async getProfile(
    @Req() req: RequestWithUser,
  ): Promise<UserProfileResponse> {
    return this.usersService.getProfile(req.user.id);
  }
}
