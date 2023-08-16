import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth/auth.service'; // 复用获取 Token 的逻辑
import { lastValueFrom, map } from 'rxjs';

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);
  private keycloakAuthServerUrl: string;
  private realm: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    this.keycloakAuthServerUrl = this.configService.get('KEYCLOAK_AUTH_SERVER_URL');
    this.realm = this.configService.get('KEYCLOAK_REALM');
  }

  // 辅助方法：获取管理 Token (使用 Client Credentials)
  private async getAdminAccessToken(): Promise<string> {
    const tokenResponse = await this.authService.clientLogin();
    return tokenResponse.access_token;
  }

  // 1. 根据用户名查找用户 ID
  async findUserByUsername(username: string) {
    const token = await this.getAdminAccessToken();
    const url = `${this.keycloakAuthServerUrl}/admin/realms/${this.realm}/users`;

    try {
      const users = await lastValueFrom(
        this.httpService.get(url, {
          headers: { Authorization: `Bearer ${token}` },
          params: { username, exact: true },
        }).pipe(map(res => res.data))
      );

      if (!users || users.length === 0) {
        throw new HttpException('User not found', HttpStatus.NOT_FOUND);
      }
      return users[0];
    } catch (e) {
      this.logger.error(e);
      throw new HttpException('Failed to fetch user', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // 2. 查找角色详情 (我们需要角色的 ID 和 Name 才能进行分配)
  async findRoleByName(roleName: string) {
    const token = await this.getAdminAccessToken();
    // 注意：这里查找的是 Realm Role。如果是 Client Role，URL 会不同。
    const url = `${this.keycloakAuthServerUrl}/admin/realms/${this.realm}/roles/${roleName}`;

    try {
      return await lastValueFrom(
        this.httpService.get(url, {
          headers: { Authorization: `Bearer ${token}` },
        }).pipe(map(res => res.data))
      );
    } catch (e) {
      if (e.response?.status === 404) {
        throw new HttpException(`Role '${roleName}' not found`, HttpStatus.NOT_FOUND);
      }
      throw e;
    }
  }

  // 3. 核心功能：给用户分配角色
  async assignRole(username: string, roleName: string) {
    const user = await this.findUserByUsername(username);
    const role = await this.findRoleByName(roleName);
    const token = await this.getAdminAccessToken();

    const url = `${this.keycloakAuthServerUrl}/admin/realms/${this.realm}/users/${user.id}/role-mappings/realm`;

    try {
      // Keycloak API 要求发送一个角色对象数组
      await lastValueFrom(
        this.httpService.post(url, [role], {
          headers: { Authorization: `Bearer ${token}` },
        })
      );
      return {
        message: `Role '${roleName}' successfully assigned to user '${username}'`,
        userId: user.id,
        roleId: role.id
      };
    } catch (e) {
      this.logger.error(e);
      throw new HttpException('Failed to assign role', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
