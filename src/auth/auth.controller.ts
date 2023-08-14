import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { Unprotected } from 'nest-keycloak-connect';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @Unprotected() // Login endpoint must be public
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }
}
