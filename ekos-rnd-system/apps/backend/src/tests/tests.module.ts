import { Module } from '@nestjs/common';
import { TestsService } from './tests.service';
import { TestsController } from './tests.controller';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  providers: [TestsService, PrismaService],
  controllers: [TestsController],
  exports: [TestsService],
})
export class TestsModule {}
