-- CreateTable
CREATE TABLE "sms_history" (
    "id" SERIAL NOT NULL,
    "recipient_type" TEXT NOT NULL,
    "recipient_id" INTEGER,
    "recipient_name" TEXT,
    "mobile" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "template_id" INTEGER,
    "status" INTEGER NOT NULL,
    "status_message" TEXT,
    "madrasa_id" INTEGER NOT NULL,
    "sent_by" INTEGER NOT NULL,
    "sent_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sms_history_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "sms_history_madrasa_id_idx" ON "sms_history"("madrasa_id");

-- CreateIndex
CREATE INDEX "sms_history_recipient_type_recipient_id_idx" ON "sms_history"("recipient_type", "recipient_id");

-- CreateIndex
CREATE INDEX "sms_history_sent_at_idx" ON "sms_history"("sent_at");

