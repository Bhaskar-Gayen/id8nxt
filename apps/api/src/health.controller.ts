import { Controller, Get } from '@nestjs/common';
import { UsageService } from './usage.service';

@Controller('health')
export class HealthController {
  constructor(private readonly usage: UsageService) {}

  @Get()
  health() {
    return {
      ok: true,
      rows: this.usage.rowCount,
      issues: this.usage.issues.length,
    };
  }
}
