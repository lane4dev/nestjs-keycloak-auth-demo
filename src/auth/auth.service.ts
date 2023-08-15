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

  // 1. Password Grant (User Login)
  async login(loginDto: any) {
    const { username, password } = loginDto;
    const url = this.getTokenUrl();
    const params = new URLSearchParams();
    params.append('grant_type', 'password');
    params.append('client_id', this.clientId);
    params.append('client_secret', this.clientSecret);
    params.append('username', username);
    params.append('password', password);

    console.log('AuthService.login - URL:', url);
    console.log('AuthService.login - Params:', params.toString());

    return this.postToKeycloak(url, params);
  }

  // 2. Client Credentials Grant (Machine-to-Machine)
  async clientLogin() {
    const url = this.getTokenUrl();
    const params = new URLSearchParams();
    params.append('grant_type', 'client_credentials');
    params.append('client_id', this.clientId);
    params.append('client_secret', this.clientSecret);

    return this.postToKeycloak(url, params);
  }

  // 3. Refresh Token Flow
  async refresh(refreshToken: string) {
    const url = this.getTokenUrl();
    const params = new URLSearchParams();
    params.append('grant_type', 'refresh_token');
    params.append('client_id', this.clientId);
    params.append('client_secret', this.clientSecret);
    params.append('refresh_token', refreshToken);

    return this.postToKeycloak(url, params);
  }

  // 4. Logout
  async logout(refreshToken: string) {
    const url = `${this.keycloakAuthServerUrl}/realms/${this.realm}/protocol/openid-connect/logout`;
    const params = new URLSearchParams();
    params.append('client_id', this.clientId);
    params.append('client_secret', this.clientSecret);
    params.append('refresh_token', refreshToken);

    return this.postToKeycloak(url, params);
  }

  private getTokenUrl(): string {
    return `${this.keycloakAuthServerUrl}/realms/${this.realm}/protocol/openid-connect/token`;
  }

  private async postToKeycloak(url: string, params: URLSearchParams) {
    try {
      const response = await lastValueFrom(
        this.httpService.post(url, params, {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        }).pipe(map((res) => res.data)),
      );
      return response;
    } catch (error) {
      throw new HttpException(
        error.response?.data || 'Failed to interact with Keycloak',
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
