import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { UsageService } from './usage.service';

import { UsageController } from './usage.controller';

@Module({
  controllers: [HealthController, UsageController],
  providers: [UsageService],
})
export class AppModule {}
