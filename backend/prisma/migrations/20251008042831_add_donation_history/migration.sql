-- CreateTable
CREATE TABLE "donation_history" (
    "id" SERIAL NOT NULL,
    "donor_id" INTEGER NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "donation_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "payment_method" TEXT,
    "receipt_number" TEXT,
    "notes" TEXT,
    "created_by" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "donation_history_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "donation_history" ADD CONSTRAINT "donation_history_donor_id_fkey" FOREIGN KEY ("donor_id") REFERENCES "donors"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Update comments for clarity
COMMENT ON COLUMN "donors"."donation_amount" IS 'Total donation amount from this donor';
COMMENT ON COLUMN "donors"."donation_date" IS 'Date of last donation';

