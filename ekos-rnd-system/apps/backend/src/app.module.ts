import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';
import { ProjectsModule } from './projects/projects.module';
import { PhasesModule } from './phases/phases.module';
import { TestsModule } from './tests/tests.module';
import { UsersModule } from './users/users.module';
import { AuditModule } from './audit/audit.module';
import { GatewayModule } from './gateway/gateway.module';
import { PrismaService } from './prisma/prisma.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        ttl: Number(configService.get<string>('THROTTLE_TTL', '60')),
        limit: Number(configService.get<string>('THROTTLE_LIMIT', '100')),
      }),
    }),
    AuthModule,
    ProjectsModule,
    PhasesModule,
    TestsModule,
    UsersModule,
    AuditModule,
    GatewayModule,
  ],
  providers: [PrismaService],
})
export class AppModule {}
