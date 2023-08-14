import { Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { KeycloakConfigService } from './keycloak-config.service';

@Module({
  imports: [NestConfigModule.forRoot()],
  providers: [KeycloakConfigService],
  exports: [KeycloakConfigService],
})
export class ConfigModule {}
