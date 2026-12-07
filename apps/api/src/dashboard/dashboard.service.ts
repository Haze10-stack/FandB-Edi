import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { getAssignedOutletIds } from '../common/outlet-access.js';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async get(acting: any) {
    const assignedOutletIds = await getAssignedOutletIds(this.prisma, acting);
    const auditWhere: any = {
      tenantId: acting.tenantId,
      ...(assignedOutletIds === null ? {} : { outletId: { in: assignedOutletIds } }),
    };
    const outletWhere: any = {
      tenantId: acting.tenantId,
      ...(assignedOutletIds === null ? {} : { id: { in: assignedOutletIds } }),
    };
    const observationWhere: any = acting.role === 'SUPER_ADMIN'
      ? {}
      : { tenantId: acting.tenantId, audit: auditWhere };
    if (acting.role === 'AUDITOR') observationWhere.createdById = acting.id;

    const [outlets, audits, failedItems, criticalObservations, openActions, recent, outletStats] = await Promise.all([
      this.prisma.outlet.count({ where: outletWhere }),
      this.prisma.audit.findMany({ where: auditWhere, include: { checklistItems: true, outlet: true } }),
      this.prisma.checklistItem.count({ where: { tenantId: acting.tenantId, status: 'FAIL', audit: auditWhere } }),
      this.prisma.observation.count({ where: { ...observationWhere, severity: 'CRITICAL' } }),
      this.prisma.correctiveAction.count({ where: { tenantId: acting.tenantId, status: { in: ['OPEN', 'IN_PROGRESS', 'OVERDUE'] }, observation: { audit: auditWhere } } }),
      this.prisma.audit.findMany({ where: auditWhere, include: { outlet: true }, orderBy: { createdAt: 'desc' }, take: 8 }),
      this.prisma.outlet.findMany({
        where: outletWhere,
        include: { audits: { where: auditWhere, include: { checklistItems: true } } },
      }),
    ]);

    const scores = audits.flatMap((audit) => {
      const applicable = audit.checklistItems.filter((x) => x.status === 'PASS' || x.status === 'FAIL').length;
      const passed = audit.checklistItems.filter((x) => x.status === 'PASS').length;
      return applicable ? [Math.round((passed / applicable) * 100)] : [];
    });
    const statusBreakdown = audits.reduce((acc: Record<string, number>, audit) => {
      acc[audit.status] = (acc[audit.status] ?? 0) + 1;
      return acc;
    }, {});
    const severityBreakdown = await this.prisma.observation.groupBy({
      by: ['severity'],
      where: observationWhere,
      _count: { _all: true },
    });

    return {
      totals: {
        outlets,
        audits: audits.length,
        completedAudits: audits.filter((x) => x.status === 'CLOSED').length,
        pendingAudits: audits.filter((x) => ['DRAFT', 'SCHEDULED', 'IN_PROGRESS', 'SUBMITTED', 'REVIEWED'].includes(x.status)).length,
        averageAuditScore: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null,
        failedChecklistItems: failedItems,
        criticalObservations,
        openCorrectiveActions: openActions,
      },
      recentAudits: recent,
      statusBreakdown: Object.entries(statusBreakdown).map(([status, count]) => ({ status, count })),
      severityBreakdown: severityBreakdown.map((x) => ({ severity: x.severity, count: x._count._all })),
      outletPerformance: outletStats.map((outlet) => {
        const scores = outlet.audits.flatMap((audit) => {
          const applicable = audit.checklistItems.filter((x) => x.status === 'PASS' || x.status === 'FAIL').length;
          const passed = audit.checklistItems.filter((x) => x.status === 'PASS').length;
          return applicable ? [Math.round((passed / applicable) * 100)] : [];
        });
        return { outletId: outlet.id, name: outlet.name, averageScore: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null };
      }),
    };
  }
}
