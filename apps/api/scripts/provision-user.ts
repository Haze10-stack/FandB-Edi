// apps/api/scripts/provision-user.ts
import { PrismaClient, UserRole } from '../generated/prisma/client.js'
import { PrismaPg } from '@prisma/adapter-pg'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

async function main() {
  // Step 1: Make sure a Tenant exists first (skip if you already have one)
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'default' },
    update: {},
    create: {
      name: 'Default Tenant',
      slug: 'default',
    },
  })

  // Step 2: Create the user with the Supabase UUID
  const user = await prisma.user.create({
    data: {
      id: '0e3a7653-4d44-4d83-a654-337204cad054',
      email: 'a@gmail.com',
      name: 'Admin User',
      role: UserRole.SUPER_ADMIN,
      tenantId: tenant.id,
    },
  })

  console.log('✓ User created:', user)
}

main().finally(() => prisma.$disconnect())