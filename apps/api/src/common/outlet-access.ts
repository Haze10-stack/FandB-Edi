export type OutletScopedUser = {
  id: string;
  tenantId: string;
  role: string;
};

type OutletAssignmentReader = {
  userOutletAssignment: {
    findMany(args: {
      where: { userId: string; outlet: { tenantId: string } };
      select: { outletId: true };
    }): Promise<Array<{ outletId: string }>>;
  };
};

export async function getAssignedOutletIds(
  prisma: OutletAssignmentReader,
  user: OutletScopedUser,
): Promise<string[] | null> {
  if (user.role === 'SUPER_ADMIN') return null;

  const assignments = await prisma.userOutletAssignment.findMany({
    where: {
      userId: user.id,
      outlet: { tenantId: user.tenantId },
    },
    select: { outletId: true },
  });
  return assignments.map(({ outletId }) => outletId);
}
