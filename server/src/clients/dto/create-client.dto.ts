import { ClientStatus, ClientType } from '@prisma/client';
import { IsEmail, IsEnum, IsInt, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class CreateClientDto {
  @IsString()
  @MinLength(2)
  @MaxLength(200)
  name: string;

  @IsOptional()
  @IsEnum(ClientType)
  type?: ClientType;

  @IsOptional()
  @IsEnum(ClientStatus)
  status?: ClientStatus;

  @IsOptional()
  @IsEmail()
  email?: string;

  /** Ukrainian phone in international format, e.g. +380671234567 */
  @IsOptional()
  @Matches(/^\+380\d{9}$/, { message: 'phone must look like +380XXXXXXXXX' })
  phone?: string;

  /** ЄДРПОУ (8 digits) for companies or РНОКПП (10 digits) for sole proprietors. */
  @IsOptional()
  @Matches(/^(\d{8}|\d{10})$/, { message: 'edrpou must have 8 or 10 digits' })
  edrpou?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  source?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  notes?: string;

  @IsOptional()
  @IsInt()
  ownerId?: number;
}
