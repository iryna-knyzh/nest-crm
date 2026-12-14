import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { NbuService } from './nbu/nbu.service';

@ApiTags('integrations')
@ApiBearerAuth()
@Controller('integrations')
export class IntegrationsController {
  constructor(private readonly nbu: NbuService) {}

  @Get('rates')
  rates() {
    return this.nbu.getRates();
  }
}
