import { Controller, Get, Post, Body, BadRequestException } from '@nestjs/common';
import { AuthenticatedUser, Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiBody } from '@nestjs/swagger';

@ApiTags('user')
@ApiBearerAuth()
@Controller('user')
export class UserController {

  // 任何登录用户都可以访问
  @Get('me')
  @ApiOperation({ summary: 'Get current user profile from Token' })
  getMe(@AuthenticatedUser() user: any) {
    return {
      id: user.sub, // Keycloak 的唯一用户 ID
      username: user.preferred_username,
      email: user.email,
      emailVerified: user.email_verified,
      roles: user.realm_access?.roles || [],
      // 如果 Keycloak 配置了自定义 User Attributes (如 department)，也会在这里
      department: user.department || 'N/A', 
    };
  }

  // 模拟修改个人简介
  @Post('update-bio')
  @ApiOperation({ summary: 'Update user bio (Ownership check)' })
  @ApiBody({ schema: { example: { userId: 'uuid-from-keycloak', bio: 'Hello World' } } })
  updateBio(@AuthenticatedUser() user: any, @Body() body: { userId: string; bio: string }) {
    // 核心逻辑：检查资源所有权
    // user.sub 是 Token 中的用户 ID
    if (user.sub !== body.userId) {
      throw new BadRequestException('You can only update your own profile! (Ownership mismatch)');
    }

    return {
      status: 'success',
      message: `Bio updated for user ${user.preferred_username}`,
      newBio: body.bio
    };
  }

  @Get('admin-debug')
  @Roles({ roles: ['realm:admin'] })
  @ApiOperation({ summary: 'Admin only debug info' })
  getAdminDebugInfo(@AuthenticatedUser() user: any) {
    return {
      message: 'Hello Admin',
      serverTime: new Date(),
      requestorId: user.sub
    };
  }
}
