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
import { TestsService } from './tests.service';
import { CreateTestDto, UpdateTestDto } from './tests.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '@ekos-rnd-system/shared';

@Controller('projects/:projectId/tests')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TestsController {
  constructor(private testsService: TestsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.PM, UserRole.ENGINEER)
  async create(
    @Param('projectId') projectId: string,
    @Body() createTestDto: CreateTestDto,
    @CurrentUser() user: any,
  ) {
    return this.testsService.create(projectId, createTestDto, user.id, user.tenantId);
  }

  @Get()
  async findByProject(
    @Param('projectId') projectId: string,
    @CurrentUser() user: any,
  ) {
    return this.testsService.findByProjectId(projectId, user.tenantId);
  }

  @Get(':testId')
  async findById(
    @Param('projectId') projectId: string,
    @Param('testId') testId: string,
    @CurrentUser() user: any,
  ) {
    return this.testsService.findById(projectId, testId, user.tenantId);
  }

  @Patch(':testId')
  @Roles(UserRole.ADMIN, UserRole.PM, UserRole.ENGINEER)
  async update(
    @Param('projectId') projectId: string,
    @Param('testId') testId: string,
    @Body() updateTestDto: UpdateTestDto,
    @CurrentUser() user: any,
  ) {
    return this.testsService.update(projectId, testId, updateTestDto, user.id, user.tenantId);
  }

  @Delete(':testId')
  @Roles(UserRole.ADMIN, UserRole.PM)
  async delete(
    @Param('projectId') projectId: string,
    @Param('testId') testId: string,
    @CurrentUser() user: any,
  ) {
    await this.testsService.delete(projectId, testId, user.id, user.tenantId);
    return { message: 'Test deleted successfully' };
  }
}
