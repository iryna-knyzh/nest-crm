import { ClientStatus, ClientType } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsIn, IsInt, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export const CLIENT_SORT_FIELDS = ['name', 'createdAt', 'status'] as const;

export class QueryClientsDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(ClientStatus)
  status?: ClientStatus;

  @IsOptional()
  @IsEnum(ClientType)
  type?: ClientType;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  ownerId?: number;

  @IsOptional()
  @IsIn(CLIENT_SORT_FIELDS)
  sortBy: (typeof CLIENT_SORT_FIELDS)[number] = 'createdAt';
}
