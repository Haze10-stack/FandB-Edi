ALTER TABLE "observations"
ADD COLUMN "createdById" UUID;

CREATE INDEX "observations_createdById_idx"
ON "observations"("createdById");

ALTER TABLE "observations"
ADD CONSTRAINT "observations_createdById_fkey"
FOREIGN KEY ("createdById") REFERENCES "users"("id")
ON DELETE SET NULL
ON UPDATE CASCADE;
