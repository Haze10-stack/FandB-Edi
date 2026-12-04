export const AuditStatus = {
  DRAFT: 'DRAFT',
  SCHEDULED: 'SCHEDULED',
  IN_PROGRESS: 'IN_PROGRESS',
  SUBMITTED: 'SUBMITTED',
  REVIEWED: 'REVIEWED',
  CLOSED: 'CLOSED',
} as const;
export type AuditStatus = (typeof AuditStatus)[keyof typeof AuditStatus];

export const AUDIT_TRANSITIONS: Record<AuditStatus, AuditStatus[]> = {
  DRAFT:       ['SCHEDULED'],
  SCHEDULED:   ['IN_PROGRESS', 'DRAFT'],
  IN_PROGRESS: ['SUBMITTED'],
  SUBMITTED:   ['REVIEWED', 'IN_PROGRESS'],
  REVIEWED:    ['CLOSED'],
  CLOSED:      [],
};

export const TRANSITION_PERMISSIONS: Record<string, string[]> = {
  'DRAFT->SCHEDULED':       ['SUPER_ADMIN', 'AUDITOR'],
  'SCHEDULED->IN_PROGRESS': ['SUPER_ADMIN', 'AUDITOR'],
  'SCHEDULED->DRAFT':       ['SUPER_ADMIN', 'AUDITOR'],
  'IN_PROGRESS->SUBMITTED': ['SUPER_ADMIN', 'AUDITOR'],
  'SUBMITTED->REVIEWED':    ['SUPER_ADMIN', 'AUDITOR'],
  'SUBMITTED->IN_PROGRESS': ['SUPER_ADMIN', 'AUDITOR'],
  'REVIEWED->CLOSED':       ['SUPER_ADMIN'],
};

export const TRANSITION_TIMESTAMPS: Record<string, string> = {
  'SCHEDULED->IN_PROGRESS': 'startedAt',
  'IN_PROGRESS->SUBMITTED': 'submittedAt',
  'SUBMITTED->REVIEWED':    'reviewedAt',
  'REVIEWED->CLOSED':       'closedAt',
};

export function isValidTransition(from: AuditStatus, to: AuditStatus): boolean {
  return AUDIT_TRANSITIONS[from].includes(to);
}

export function canTransition(from: AuditStatus, to: AuditStatus, role: string): boolean {
  if (!isValidTransition(from, to)) return false;
  const allowed = TRANSITION_PERMISSIONS[`${from}->${to}`];
  if (!allowed) return false;
  return allowed.includes(role);
}

export const REMINDER_CONFIG = {
  triggerOnStatus: ['SCHEDULED', 'IN_PROGRESS'] as AuditStatus[],
  firstReminderDaysBeforeAudit: 3,
  escalationThreshold: 2,
  maxReminders: 5,
} as const;

export const STATUS_META: Record<AuditStatus, { label: string; color: string }> = {
  DRAFT:       { label: 'Draft',       color: 'gray'   },
  SCHEDULED:   { label: 'Scheduled',   color: 'blue'   },
  IN_PROGRESS: { label: 'In Progress', color: 'yellow' },
  SUBMITTED:   { label: 'Submitted',   color: 'orange' },
  REVIEWED:    { label: 'Reviewed',    color: 'purple' },
  CLOSED:      { label: 'Closed',      color: 'green'  },
};