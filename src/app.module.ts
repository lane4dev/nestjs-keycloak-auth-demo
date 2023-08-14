import { Module } from '@nestjs/common';
import {
  KeycloakConnectModule,
} from 'nest-keycloak-connect';

import { ConfigModule } from './config/config.module';
import { KeycloakConfigService } from './config/keycloak-config.service';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    KeycloakConnectModule.registerAsync({
      useExisting: KeycloakConfigService,
      imports: [ConfigModule],
    })
  ],
  controllers: [AppController],
  providers: [
    AppService,
  ],
})
export class AppModule {}
