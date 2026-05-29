-- CreateEnum
CREATE TYPE "PerformerRole" AS ENUM ('BRIGADIER', 'WORKER', 'CONTRACTOR');

-- CreateTable
CREATE TABLE "work_types" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "unit" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "work_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "work_log_entries" (
    "id" UUID NOT NULL,
    "workDate" DATE NOT NULL,
    "workTypeId" UUID NOT NULL,
    "volume" DECIMAL(12,3) NOT NULL,
    "performerFullName" TEXT NOT NULL,
    "performerRole" "PerformerRole" NOT NULL,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "work_log_entries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "work_types_name_key" ON "work_types"("name");

-- CreateIndex
CREATE INDEX "work_log_entries_workDate_idx" ON "work_log_entries"("workDate");

-- CreateIndex
CREATE INDEX "work_log_entries_workTypeId_idx" ON "work_log_entries"("workTypeId");

-- AddForeignKey
ALTER TABLE "work_log_entries" ADD CONSTRAINT "work_log_entries_workTypeId_fkey" FOREIGN KEY ("workTypeId") REFERENCES "work_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
