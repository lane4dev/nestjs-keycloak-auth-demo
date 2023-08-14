import { Module } from '@nestjs/common';
import {
  KeycloakConnectModule,
} from 'nest-keycloak-connect';

import { KeycloakConfigService } from './config/keycloak-config.service';
import { ConfigModule } from './config/config.module';
import { AuthModule } from './auth/auth.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    KeycloakConnectModule.registerAsync({
      useExisting: KeycloakConfigService,
      imports: [ConfigModule],
    }),
    AuthModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
  ],
})
export class AppModule {}
