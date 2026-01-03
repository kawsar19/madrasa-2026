-- AlterTable
ALTER TABLE "users" ADD COLUMN     "birth_certificate_number" TEXT,
ADD COLUMN     "district" TEXT,
ADD COLUMN     "father_name" TEXT,
ADD COLUMN     "gender" TEXT,
ADD COLUMN     "mother_name" TEXT,
ADD COLUMN     "union" TEXT,
ADD COLUMN     "upozilla" TEXT,
ADD COLUMN     "village" TEXT;

-- CreateTable
CREATE TABLE "sms_templates" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "category" TEXT,
    "madrasa_id" INTEGER NOT NULL,
    "created_by" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sms_templates_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "sms_templates" ADD CONSTRAINT "sms_templates_madrasa_id_fkey" FOREIGN KEY ("madrasa_id") REFERENCES "madrasas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sms_templates" ADD CONSTRAINT "sms_templates_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
