import { ApiProperty } from '@nestjs/swagger';

export class LogoutDto {
  @ApiProperty({ description: 'The refresh token to identify the session' })
  refreshToken: string;
}
