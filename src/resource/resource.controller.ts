import { Controller, Get } from '@nestjs/common';
import { ResourceService } from './resource.service';
import { AuthenticatedUser, Public } from 'nest-keycloak-connect';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('resource')
@ApiBearerAuth()
@Controller('resource')
export class ResourceController {
  constructor(private readonly resourceService: ResourceService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Returns dynamic content based on user roles' })
  // 这里我们不使用 @Roles 限制，因为我们希望所有登录用户都能访问，但在内部区分内容
  // 只要不加 @Unprotected，默认就是需要登录的 (根据 AppModule 的 Guard 配置)
  getDashboard(@AuthenticatedUser() user: any) {
    return this.resourceService.getDashboard(user);
  }
}
