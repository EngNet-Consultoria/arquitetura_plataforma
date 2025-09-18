import { Controller, Get } from '@nestjs/common';
import { UserService } from '../application/user/user.service';

@Controller('users')
export class UsersController {
  constructor(private readonly service: UserService) {}

  @Get('active-count')
  activeCount() {
    return this.service.countActive();
  }
}
