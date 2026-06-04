import { Controller, Get, Query, Param, UseGuards } from '@nestjs/common';
import { AuditService } from './audit.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('audit-logs')
@UseGuards(JwtAuthGuard)
export class AuditController {
  constructor(private auditService: AuditService) {}

  @Get()
  async findAll(
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 20,
    @Query('tableName') tableName?: string,
    @Query('userId') userId?: string,
    @CurrentUser() user: any,
  ) {
    return this.auditService.findAll(user.tenantId, page, pageSize, tableName, userId);
  }

  @Get('record/:recordId')
  async findByRecord(
    @Param('recordId') recordId: string,
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 20,
    @CurrentUser() user: any,
  ) {
    return this.auditService.findByRecord(recordId, user.tenantId, page, pageSize);
  }
}
