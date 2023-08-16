import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { DeveloperService } from './developer.service';
import { CreateDeveloperDto } from './dto/create-developer.dto';
import { UpdateDeveloperDto } from './dto/update-developer.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Resource, Roles, Scopes, Unprotected } from 'nest-keycloak-connect';

@ApiTags('developer')
@ApiBearerAuth()
@Resource('developer')
@Controller('developer')
export class DeveloperController {
  constructor(private readonly developerService: DeveloperService) {}

  @Post()
  @Roles({ roles: ['realm:developer', 'realm:admin'] })
  @Scopes('create')
  create(@Body() createDeveloperDto: CreateDeveloperDto) {
    return this.developerService.create(createDeveloperDto);
  }

  @Get()
  @Unprotected()
  findAll() {
    return this.developerService.findAll();
  }

  @Get(':id')
  @Unprotected()
  findOne(@Param('id') id: string) {
    return this.developerService.findOne(+id);
  }

  @Patch(':id')
  @Roles({ roles: ['realm:developer'] })
  @Scopes('update')
  update(
    @Param('id') id: string,
    @Body() updateDeveloperDto: UpdateDeveloperDto,
  ) {
    return this.developerService.update(+id, updateDeveloperDto);
  }

  @Delete(':id')
  @Roles({ roles: ['realm:admin'] })
  @Scopes('delete')
  remove(@Param('id') id: string) {
    return this.developerService.remove(+id);
  }
}
