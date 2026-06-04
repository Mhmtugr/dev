import { Module } from '@nestjs/common';
import { ProjectsGateway } from './projects.gateway';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  providers: [ProjectsGateway, PrismaService],
})
export class GatewayModule {}
