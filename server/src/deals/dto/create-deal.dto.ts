import { Currency } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsNumber, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';

export class CreateDealDto {
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  title: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  amount: number;

  @IsOptional()
  @IsEnum(Currency)
  currency?: Currency;

  @IsInt()
  clientId: number;

  @IsOptional()
  @IsInt()
  ownerId?: number;
}
