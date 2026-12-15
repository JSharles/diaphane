import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { ProjectsModule } from './projects/projects.module';
import { InvitationsModule } from './invitations/invitations.module';
import { BoardConnectionsModule } from './board-connections/board-connections.module';
import { ConnectionsModule } from './connections/connections.module';
import { CurrentTaskModule } from './current-task/current-task.module';
import { TaskVulgarizationModule } from './task-vulgarization/task-vulgarization.module';
import { NotionConnectionModule } from './notion-connection/notion-connection.module';
import { ScheduleModule } from '@nestjs/schedule';
import { GenerationModule } from './generation/generation.module';
import { DocumentationModule } from './documentation/documentation.module';
import { RateLimitModule } from './rate-limit/rate-limit.module';
import { BetaSignupsModule } from './beta-signups/beta-signups.module';
import { PasswordResetModule } from './password-reset/password-reset.module';
import { AvatarsModule } from './avatars/avatars.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    RateLimitModule,
    PrismaModule,
    AuthModule,
    ProjectsModule,
    InvitationsModule,
    ConnectionsModule,
    BoardConnectionsModule,
    TaskVulgarizationModule,
    CurrentTaskModule,
    NotionConnectionModule,
    GenerationModule,
    DocumentationModule,
    BetaSignupsModule,
    PasswordResetModule,
    AvatarsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
