-- Add sms_balance field to madrasas table
ALTER TABLE "madrasas" ADD COLUMN "sms_balance" INTEGER NOT NULL DEFAULT 0;

