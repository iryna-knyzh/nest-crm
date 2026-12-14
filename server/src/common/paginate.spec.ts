import { skipTake, toPaginated } from './paginate';

describe('paginate helpers', () => {
  it('computes skip/take', () => {
    expect(skipTake(1, 10)).toEqual({ skip: 0, take: 10 });
    expect(skipTake(3, 20)).toEqual({ skip: 40, take: 20 });
  });

  it('builds meta and never returns 0 pages', () => {
    expect(toPaginated([], 0, 1, 10).meta.pages).toBe(1);
    expect(toPaginated([1, 2], 21, 1, 10).meta).toEqual({ total: 21, page: 1, limit: 10, pages: 3 });
  });
});
