import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from '../auth/auth.module'; // 导入 AuthModule 以使用 AuthService
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';

@Module({
  imports: [HttpModule, ConfigModule, AuthModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
