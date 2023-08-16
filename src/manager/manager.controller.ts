import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { ManagerService } from './manager.service';
import { CreateManagerDto } from './dto/create-manager.dto';
import { UpdateManagerDto } from './dto/update-manager.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Resource, Roles, Scopes } from 'nest-keycloak-connect';

@ApiTags('manager')
@ApiBearerAuth()
@Roles({ roles: ['realm:manager', 'realm:admin'] })
@Resource('manager')
@Controller('manager')
export class ManagerController {
  constructor(private readonly managerService: ManagerService) {}

  @Post()
  @Scopes('create')
  create(@Body() createManagerDto: CreateManagerDto) {
    return this.managerService.create(createManagerDto);
  }

  @Get()
  @Scopes('view')
  findAll() {
    return this.managerService.findAll();
  }

  @Get(':id')
  @Scopes('view')
  findOne(@Param('id') id: string) {
    return this.managerService.findOne(+id);
  }

  @Patch(':id')
  @Scopes('update')
  update(@Param('id') id: string, @Body() updateManagerDto: UpdateManagerDto) {
    return this.managerService.update(+id, updateManagerDto);
  }

  @Delete(':id')
  @Scopes('delete')
  remove(@Param('id') id: string) {
    return this.managerService.remove(+id);
  }
}
