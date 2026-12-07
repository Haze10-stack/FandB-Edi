import { canTransition, isValidTransition } from './audit-states.js';

describe('audit state machine', () => {
  it('allows the standard lifecycle', () => {
    expect(isValidTransition('DRAFT', 'SCHEDULED')).toBe(true);
    expect(isValidTransition('SCHEDULED', 'IN_PROGRESS')).toBe(true);
    expect(isValidTransition('IN_PROGRESS', 'SUBMITTED')).toBe(true);
  });

  it('rejects invalid transitions', () => {
    expect(isValidTransition('DRAFT', 'CLOSED')).toBe(false);
  });

  it('enforces transition role permissions', () => {
    expect(canTransition('SCHEDULED', 'IN_PROGRESS', 'AUDITOR')).toBe(true);
    expect(canTransition('REVIEWED', 'CLOSED', 'AUDITOR')).toBe(false);
    expect(canTransition('REVIEWED', 'CLOSED', 'SUPER_ADMIN')).toBe(true);
  });
});
