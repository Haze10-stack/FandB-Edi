ALTER TABLE "tenants" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "brands" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "outlets" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "audits" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "checklist_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "observations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "corrective_actions" ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_brands ON "brands"
  FOR ALL USING ("tenantId" = (SELECT "tenantId" FROM "users" WHERE "id" = auth.uid()));

CREATE POLICY tenant_isolation_outlets ON "outlets"
  FOR ALL USING ("tenantId" = (SELECT "tenantId" FROM "users" WHERE "id" = auth.uid()));

CREATE POLICY tenant_isolation_users ON "users"
  FOR ALL USING ("tenantId" = (SELECT "tenantId" FROM "users" WHERE "id" = auth.uid()));

CREATE POLICY tenant_isolation_audits ON "audits"
  FOR ALL USING ("tenantId" = (SELECT "tenantId" FROM "users" WHERE "id" = auth.uid()));

CREATE POLICY tenant_isolation_checklists ON "checklist_items"
  FOR ALL USING ("tenantId" = (SELECT "tenantId" FROM "users" WHERE "id" = auth.uid()));

CREATE POLICY tenant_isolation_observations ON "observations"
  FOR ALL USING ("tenantId" = (SELECT "tenantId" FROM "users" WHERE "id" = auth.uid()));

CREATE POLICY tenant_isolation_actions ON "corrective_actions"
  FOR ALL USING ("tenantId" = (SELECT "tenantId" FROM "users" WHERE "id" = auth.uid()));
