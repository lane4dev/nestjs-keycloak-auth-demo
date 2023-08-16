import { Controller, Post, Body, Get, Query } from '@nestjs/common';
import { AdminService } from './admin.service';
import { Roles } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiBody, ApiQuery } from '@nestjs/swagger';

@ApiTags('admin')
@ApiBearerAuth()
@Controller('admin')
@Roles({ roles: ['realm:admin'] }) // 整个控制器只有 Admin 可以访问
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Post('assign-role')
  @ApiOperation({ summary: 'Assign a realm role to a user dynamically' })
  @ApiBody({ 
    schema: { 
      type: 'object', 
      properties: { 
        username: { type: 'string', example: 'lane' }, 
        roleName: { type: 'string', example: 'realm:manager' } 
      } 
    } 
  })
  async assignRole(@Body() body: { username: string; roleName: string }) {
    return this.adminService.assignRole(body.username, body.roleName);
  }

  @Get('users/search')
  @ApiOperation({ summary: 'Find user details by username' })
  @ApiQuery({ name: 'username', required: true })
  async findUser(@Query('username') username: string) {
    return this.adminService.findUserByUsername(username);
  }
}
