import { Currency } from '@prisma/client';
import { IsEmail, IsEnum, IsNumber, IsOptional, IsString, Matches, MaxLength, Min, MinLength } from 'class-validator';

/** Payload sent by an external website form / partner system. */
export class CreateLeadDto {
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  name: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @Matches(/^\+380\d{9}$/, { message: 'phone must look like +380XXXXXXXXX' })
  phone?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(200)
  subject: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  budget?: number;

  @IsOptional()
  @IsEnum(Currency)
  currency?: Currency;

  @IsString()
  @MaxLength(100)
  source: string;
}
