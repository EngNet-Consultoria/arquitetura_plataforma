import { Controller, Post, Query } from '@nestjs/common';
import { SeedService } from './seed.service';

@Controller('dev/seed')
export class SeedController {
  constructor(private readonly seed: SeedService) {}

  @Post()
  run(@Query('full') full?: string) {
    return this.seed.run(full === 'true');
  }
}
