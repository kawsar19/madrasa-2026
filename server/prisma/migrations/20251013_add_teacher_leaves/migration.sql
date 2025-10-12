-- CreateTable
CREATE TABLE "teacher_leaves" (
    "id" SERIAL NOT NULL,
    "teacher_id" INTEGER NOT NULL,
    "leave_type" TEXT NOT NULL DEFAULT 'casual',
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "total_days" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "reviewed_by" INTEGER,
    "reviewed_at" TIMESTAMP(3),
    "review_notes" TEXT,
    "madrasa_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "teacher_leaves_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "teacher_leaves_teacher_id_idx" ON "teacher_leaves"("teacher_id");

-- CreateIndex
CREATE INDEX "teacher_leaves_madrasa_id_idx" ON "teacher_leaves"("madrasa_id");

-- CreateIndex
CREATE INDEX "teacher_leaves_status_idx" ON "teacher_leaves"("status");

-- CreateIndex
CREATE INDEX "teacher_leaves_start_date_end_date_idx" ON "teacher_leaves"("start_date", "end_date");

