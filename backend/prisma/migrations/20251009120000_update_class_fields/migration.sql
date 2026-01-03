-- AlterTable
ALTER TABLE "classes" DROP COLUMN "max_students",
ADD COLUMN "start_date" DATE,
ADD COLUMN "end_date" DATE,
ADD COLUMN "is_past_class" BOOLEAN NOT NULL DEFAULT false;

