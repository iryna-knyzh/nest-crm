import { Global, Module } from '@nestjs/common';
import { IntegrationsController } from './integrations.controller';
import { NbuService } from './nbu/nbu.service';

@Global()
@Module({
  controllers: [IntegrationsController],
  providers: [{ provide: NbuService, useFactory: () => new NbuService(fetch) }],
  exports: [NbuService],
})
export class IntegrationsModule {}
