ALTER TABLE "collaborators" ADD COLUMN "cargo" VARCHAR(80);
CREATE INDEX "vacation_periods_hasta_idx" ON "vacation_periods"("hasta");
