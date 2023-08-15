import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { LogoutDto } from './dto/logout.dto';
import { Unprotected } from 'nest-keycloak-connect';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @Unprotected()
  @ApiOperation({ summary: 'User Login (Resource Owner Password)' })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('client-login')
  @Unprotected()
  @ApiOperation({ summary: 'Machine Login (Client Credentials)' })
  async clientLogin() {
    return this.authService.clientLogin();
  }

  @Post('refresh')
  @Unprotected()
  @ApiOperation({ summary: 'Refresh Access Token' })
  async refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refresh(dto.refreshToken);
  }

  @Post('logout')
  @Unprotected()
  @ApiOperation({ summary: 'Logout (Invalidate Session)' })
  async logout(@Body() dto: LogoutDto) {
    await this.authService.logout(dto.refreshToken);
    return { message: 'Successfully logged out' };
  }
}
