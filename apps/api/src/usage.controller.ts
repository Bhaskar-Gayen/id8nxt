import {
  BadRequestException,
  Controller,
  Get,
  Query,
  ServiceUnavailableException,
} from '@nestjs/common';
import { UsageService } from './usage.service';
import { parseUsageQuery } from './usage/query';
import type { UsageReport } from './usage/usage.types';

@Controller()
export class UsageController {
  constructor(private readonly usage: UsageService) {}

  @Get('usage')
  report(@Query() query: Record<string, unknown>): UsageReport {
    if (!this.usage.available)
      throw new ServiceUnavailableException(
        'No valid usage observations available.',
      );
    const parsed = parseUsageQuery(query, this.usage.available);
    if (!parsed.ok) throw new BadRequestException(parsed.error);
    return this.usage.getReport(parsed.value);
  }
}
