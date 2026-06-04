import { Module } from '@nestjs/common';
import { PhasesService } from './phases.service';
import { PhasesController } from './phases.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  providers: [PhasesService, PrismaService],
  controllers: [PhasesController],
  exports: [PhasesService],
})
export class PhasesModule {}
