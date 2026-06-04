import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Delete,
  Param,
  UseGuards,
} from '@nestjs/common';
import { PhasesService } from './phases.service';
import { CreatePhaseDto, UpdatePhaseDto } from './phases.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '@ekos-rnd-system/shared';

@Controller('projects/:projectId/phases')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PhasesController {
  constructor(private phasesService: PhasesService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.PM)
  async create(
    @Param('projectId') projectId: string,
    @Body() createPhaseDto: CreatePhaseDto,
    @CurrentUser() user: any,
  ) {
    return this.phasesService.create(projectId, createPhaseDto, user.id, user.tenantId);
  }

  @Get()
  async findByProject(
    @Param('projectId') projectId: string,
    @CurrentUser() user: any,
  ) {
    return this.phasesService.findByProjectId(projectId, user.tenantId);
  }

  @Get(':phaseId')
  async findById(
    @Param('projectId') projectId: string,
    @Param('phaseId') phaseId: string,
    @CurrentUser() user: any,
  ) {
    return this.phasesService.findById(projectId, phaseId, user.tenantId);
  }

  @Patch(':phaseId')
  @Roles(UserRole.ADMIN, UserRole.PM, UserRole.ENGINEER)
  async update(
    @Param('projectId') projectId: string,
    @Param('phaseId') phaseId: string,
    @Body() updatePhaseDto: UpdatePhaseDto,
    @CurrentUser() user: any,
  ) {
    return this.phasesService.update(projectId, phaseId, updatePhaseDto, user.id, user.tenantId);
  }

  @Delete(':phaseId')
  @Roles(UserRole.ADMIN, UserRole.PM)
  async delete(
    @Param('projectId') projectId: string,
    @Param('phaseId') phaseId: string,
    @CurrentUser() user: any,
  ) {
    await this.phasesService.delete(projectId, phaseId, user.id, user.tenantId);
    return { message: 'Phase deleted successfully' };
  }
}
