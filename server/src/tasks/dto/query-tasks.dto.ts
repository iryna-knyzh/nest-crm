import { TaskPriority, TaskStatus } from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsIn, IsInt, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export const TASK_SORT_FIELDS = ['dueDate', 'createdAt', 'priority', 'title'] as const;
const toBool = ({ value }: { value: unknown }) => value === true || value === 'true' || value === '1';

export class QueryTasksDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  assigneeId?: number;

  /** Only tasks assigned to the current user. */
  @IsOptional()
  @Transform(toBool)
  @IsBoolean()
  mine?: boolean;

  /** Only unfinished tasks past their due date. */
  @IsOptional()
  @Transform(toBool)
  @IsBoolean()
  overdue?: boolean;

  @IsOptional()
  @IsIn(TASK_SORT_FIELDS)
  sortBy: (typeof TASK_SORT_FIELDS)[number] = 'dueDate';
}
