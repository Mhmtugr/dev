import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  async findAll(
    @Query('page') page: number = 1,
    @Query('pageSize') pageSize: number = 10,
    @CurrentUser() user: any,
  ) {
    return this.usersService.findAll(user.tenantId, page, pageSize);
  }

  @Get('active')
  async getActiveUsers(@CurrentUser() user: any) {
    return this.usersService.getActiveUsers(user.tenantId);
  }

  @Get(':id')
  async findById(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    return this.usersService.findById(id, user.tenantId);
  }
}
