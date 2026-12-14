import { canTransition } from './deal-stage.rules';

describe('canTransition', () => {
  it.each([
    ['NEW', 'QUALIFIED', 'MANAGER', true],
    ['QUALIFIED', 'NEW', 'MANAGER', true],
    ['NEW', 'PROPOSAL', 'MANAGER', false],
    ['NEW', 'LOST', 'MANAGER', true],
    ['PROPOSAL', 'WON', 'MANAGER', false],
    ['NEGOTIATION', 'WON', 'MANAGER', true],
    ['WON', 'NEGOTIATION', 'MANAGER', false],
    ['LOST', 'NEGOTIATION', 'ADMIN', true],
    ['LOST', 'NEW', 'ADMIN', false],
  ] as const)('%s -> %s as %s = %s', (from, to, role, expected) => {
    expect(canTransition(from, to, role)).toBe(expected);
  });
});
