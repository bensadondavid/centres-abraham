/*
  Warnings:

  - The `status` column on the `PaymentRequest` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "LeadStatus" AS ENUM ('NOUVEAU', 'A_CONTACTER', 'LIEN_ENVOYE', 'PAYE', 'ANNULE');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('NOUVEAU', 'EN_ATTENTE', 'PAYE');

-- AlterTable
ALTER TABLE "Lead" ADD COLUMN     "internalComment" TEXT,
ADD COLUMN     "status" "LeadStatus" NOT NULL DEFAULT 'NOUVEAU';

-- AlterTable
ALTER TABLE "PaymentRequest" DROP COLUMN "status",
ADD COLUMN     "status" "PaymentStatus" NOT NULL DEFAULT 'NOUVEAU';

-- DropEnum
DROP TYPE "Status";

-- CreateIndex
CREATE INDEX "Lead_createdAt_idx" ON "Lead"("createdAt");

-- CreateIndex
CREATE INDEX "Lead_status_createdAt_idx" ON "Lead"("status", "createdAt");

-- CreateIndex
CREATE INDEX "Lead_email_idx" ON "Lead"("email");

-- CreateIndex
CREATE INDEX "Lead_phone_idx" ON "Lead"("phone");

-- CreateIndex
CREATE INDEX "PaymentRequest_status_createdAt_idx" ON "PaymentRequest"("status", "createdAt");
