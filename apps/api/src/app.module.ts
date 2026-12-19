import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { UsageService } from './usage.service';

@Module({ controllers: [HealthController], providers: [UsageService] })
export class AppModule {}
