import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { ICurrentUser } from '../common/interfaces/current-user.interface.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { JwtAuthGuard } from './guards/jwt.guard.js';
import { LocalAuthGuard } from './guards/local.guard.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() body: RegisterDto) {
    return this.authService.register(body);
  }

  @UseGuards(LocalAuthGuard)
  @Post('login')
  login(@Body() body: LoginDto, @CurrentUser() user: ICurrentUser) {
    return this.authService.login(user);
  }

  @Post('refresh')
  refresh() {}

  @Post('logout')
  logout() {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  getMe(@CurrentUser('id') userId: ICurrentUser['id']) {
    return this.authService.getMe(userId);
  }
}
