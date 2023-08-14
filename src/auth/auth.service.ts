import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { lastValueFrom, map } from 'rxjs';

@Injectable()
export class AuthService {
  private keycloakAuthServerUrl: string;
  private realm: string;
  private clientId: string;
  private clientSecret: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.keycloakAuthServerUrl = this.configService.get('KEYCLOAK_AUTH_SERVER_URL');
    this.realm = this.configService.get('KEYCLOAK_REALM');
    this.clientId = this.configService.get('KEYCLOAK_CLIENT_ID');
    this.clientSecret = this.configService.get('KEYCLOAK_SECRET');
  }

  async login(loginDto: any) {
    const { username, password } = loginDto;

    // Keycloak Token Endpoint
    const url = `${this.keycloakAuthServerUrl}/realms/${this.realm}/protocol/openid-connect/token`;

    const params = new URLSearchParams();
    params.append('grant_type', 'password');
    params.append('client_id', this.clientId);
    params.append('client_secret', this.clientSecret);
    params.append('username', username);
    params.append('password', password);

    try {
      const response = await lastValueFrom(
        this.httpService.post(url, params, {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        }).pipe(map((res) => res.data)),
      );
      return response;
    } catch (error) {
      throw new HttpException(
        error.response?.data || 'Failed to authenticate with Keycloak',
        error.response?.status || HttpStatus.UNAUTHORIZED,
      );
    }
  }
}
