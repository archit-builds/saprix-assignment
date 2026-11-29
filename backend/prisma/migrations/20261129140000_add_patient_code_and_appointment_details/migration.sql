-- CreateEnum
CREATE TYPE "AppointmentType" AS ENUM ('VISIT', 'CONSULTATION');

-- AlterEnum
ALTER TYPE "AppointmentStatus" ADD VALUE 'IN_PROGRESS';

-- AlterEnum
BEGIN;
CREATE TYPE "DoctorAvailability_new" AS ENUM ('AVAILABLE', 'UNAVAILABLE');
ALTER TABLE "public"."doctors" ALTER COLUMN "availability" DROP DEFAULT;
ALTER TABLE "doctors" ALTER COLUMN "availability" TYPE "DoctorAvailability_new" USING ("availability"::text::"DoctorAvailability_new");
ALTER TYPE "DoctorAvailability" RENAME TO "DoctorAvailability_old";
ALTER TYPE "DoctorAvailability_new" RENAME TO "DoctorAvailability";
DROP TYPE "public"."DoctorAvailability_old";
ALTER TABLE "doctors" ALTER COLUMN "availability" SET DEFAULT 'AVAILABLE';
COMMIT;

-- DropIndex
DROP INDEX "patients_hospital_id_idx";

-- AlterTable
ALTER TABLE "appointments" ADD COLUMN     "ends_at" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "type" "AppointmentType" NOT NULL;

-- AlterTable
ALTER TABLE "patients" ADD COLUMN     "code" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "patients_hospital_id_code_key" ON "patients"("hospital_id", "code");

