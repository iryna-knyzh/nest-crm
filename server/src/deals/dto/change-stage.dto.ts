import { DealStage } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class ChangeStageDto {
  @IsEnum(DealStage)
  stage: DealStage;
}
