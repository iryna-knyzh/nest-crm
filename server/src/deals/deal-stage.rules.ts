import { DealStage, Role } from '@prisma/client';

/**
 * Allowed stage transitions (see docs/deal-process.bpmn).
 * Open deals move forward/back one step or close as LOST at any point;
 * WON is reachable only from NEGOTIATION. Closed deals can be reopened by an admin only.
 */
const FLOW: DealStage[] = ['NEW', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION'];
export const CLOSED_STAGES: DealStage[] = ['WON', 'LOST'];

export function canTransition(from: DealStage, to: DealStage, role: Role): boolean {
  if (from === to) return true;
  if (CLOSED_STAGES.includes(from)) return role === 'ADMIN' && to === 'NEGOTIATION';
  if (to === 'LOST') return true;
  if (to === 'WON') return from === 'NEGOTIATION';
  return Math.abs(FLOW.indexOf(from) - FLOW.indexOf(to)) === 1;
}
