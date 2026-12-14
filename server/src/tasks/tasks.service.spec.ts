import { TasksService } from './tasks.service';

describe('TasksService.buildWhere', () => {
  const service = new TasksService({} as any);
  const now = new Date('2026-12-14T12:00:00Z');
  const base = { page: 1, limit: 10, order: 'asc', sortBy: 'dueDate' } as const;

  it('"mine" overrides assigneeId', () => {
    expect(service.buildWhere({ ...base, mine: true, assigneeId: 5 }, 1, now).assigneeId).toBe(1);
  });

  it('"overdue" excludes done tasks and filters by due date', () => {
    const where = service.buildWhere({ ...base, overdue: true }, 1, now);
    expect(where.dueDate).toEqual({ lt: now });
    expect(where.status).toEqual({ not: 'DONE' });
  });

  it('"overdue" keeps an explicit unfinished status', () => {
    expect(service.buildWhere({ ...base, overdue: true, status: 'IN_PROGRESS' }, 1, now).status).toBe('IN_PROGRESS');
  });
});
