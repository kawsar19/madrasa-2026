-- CreateTable
CREATE TABLE "sms_template_categories" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "madrasa_id" INTEGER NOT NULL,
    "created_by" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sms_template_categories_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "sms_template_categories_name_madrasa_id_key" ON "sms_template_categories"("name", "madrasa_id");

-- CreateIndex
CREATE INDEX "sms_template_categories_madrasa_id_idx" ON "sms_template_categories"("madrasa_id");

-- AddForeignKey
ALTER TABLE "sms_template_categories" ADD CONSTRAINT "sms_template_categories_madrasa_id_fkey" FOREIGN KEY ("madrasa_id") REFERENCES "madrasas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sms_template_categories" ADD CONSTRAINT "sms_template_categories_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddColumn
ALTER TABLE "sms_templates" ADD COLUMN "category_id" INTEGER;

-- CreateIndex
CREATE INDEX "sms_templates_category_id_idx" ON "sms_templates"("category_id");

-- AddForeignKey
ALTER TABLE "sms_templates" ADD CONSTRAINT "sms_templates_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "sms_template_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Insert default categories for existing madrasas
INSERT INTO "sms_template_categories" ("name", "description", "madrasa_id", "created_by", "is_active", "created_at", "updated_at")
SELECT 
    'donation' as name,
    'Templates for donation-related SMS' as description,
    m.id as madrasa_id,
    u.id as created_by,
    true as is_active,
    CURRENT_TIMESTAMP as created_at,
    CURRENT_TIMESTAMP as updated_at
FROM "madrasas" m
JOIN "users" u ON u.madrasa_id = m.id AND u.role = 'madrasa_principal'
WHERE m.is_active = true
ON CONFLICT ("name", "madrasa_id") DO NOTHING;

INSERT INTO "sms_template_categories" ("name", "description", "madrasa_id", "created_by", "is_active", "created_at", "updated_at")
SELECT 
    'attendance' as name,
    'Templates for attendance-related SMS' as description,
    m.id as madrasa_id,
    u.id as created_by,
    true as is_active,
    CURRENT_TIMESTAMP as created_at,
    CURRENT_TIMESTAMP as updated_at
FROM "madrasas" m
JOIN "users" u ON u.madrasa_id = m.id AND u.role = 'madrasa_principal'
WHERE m.is_active = true
ON CONFLICT ("name", "madrasa_id") DO NOTHING;

INSERT INTO "sms_template_categories" ("name", "description", "madrasa_id", "created_by", "is_active", "created_at", "updated_at")
SELECT 
    'exam' as name,
    'Templates for exam-related SMS' as description,
    m.id as madrasa_id,
    u.id as created_by,
    true as is_active,
    CURRENT_TIMESTAMP as created_at,
    CURRENT_TIMESTAMP as updated_at
FROM "madrasas" m
JOIN "users" u ON u.madrasa_id = m.id AND u.role = 'madrasa_principal'
WHERE m.is_active = true
ON CONFLICT ("name", "madrasa_id") DO NOTHING;

INSERT INTO "sms_template_categories" ("name", "description", "madrasa_id", "created_by", "is_active", "created_at", "updated_at")
SELECT 
    'general' as name,
    'General purpose SMS templates' as description,
    m.id as madrasa_id,
    u.id as created_by,
    true as is_active,
    CURRENT_TIMESTAMP as created_at,
    CURRENT_TIMESTAMP as updated_at
FROM "madrasas" m
JOIN "users" u ON u.madrasa_id = m.id AND u.role = 'madrasa_principal'
WHERE m.is_active = true
ON CONFLICT ("name", "madrasa_id") DO NOTHING;

INSERT INTO "sms_template_categories" ("name", "description", "madrasa_id", "created_by", "is_active", "created_at", "updated_at")
SELECT 
    'দান' as name,
    'দান সংক্রান্ত SMS টেমপ্লেট' as description,
    m.id as madrasa_id,
    u.id as created_by,
    true as is_active,
    CURRENT_TIMESTAMP as created_at,
    CURRENT_TIMESTAMP as updated_at
FROM "madrasas" m
JOIN "users" u ON u.madrasa_id = m.id AND u.role = 'madrasa_principal'
WHERE m.is_active = true
ON CONFLICT ("name", "madrasa_id") DO NOTHING;

INSERT INTO "sms_template_categories" ("name", "description", "madrasa_id", "created_by", "is_active", "created_at", "updated_at")
SELECT 
    'উপস্থিতি' as name,
    'উপস্থিতি সংক্রান্ত SMS টেমপ্লেট' as description,
    m.id as madrasa_id,
    u.id as created_by,
    true as is_active,
    CURRENT_TIMESTAMP as created_at,
    CURRENT_TIMESTAMP as updated_at
FROM "madrasas" m
JOIN "users" u ON u.madrasa_id = m.id AND u.role = 'madrasa_principal'
WHERE m.is_active = true
ON CONFLICT ("name", "madrasa_id") DO NOTHING;

INSERT INTO "sms_template_categories" ("name", "description", "madrasa_id", "created_by", "is_active", "created_at", "updated_at")
SELECT 
    'পরীক্ষা' as name,
    'পরীক্ষা সংক্রান্ত SMS টেমপ্লেট' as description,
    m.id as madrasa_id,
    u.id as created_by,
    true as is_active,
    CURRENT_TIMESTAMP as created_at,
    CURRENT_TIMESTAMP as updated_at
FROM "madrasas" m
JOIN "users" u ON u.madrasa_id = m.id AND u.role = 'madrasa_principal'
WHERE m.is_active = true
ON CONFLICT ("name", "madrasa_id") DO NOTHING;

INSERT INTO "sms_template_categories" ("name", "description", "madrasa_id", "created_by", "is_active", "created_at", "updated_at")
SELECT 
    'সাধারণ' as name,
    'সাধারণ উদ্দেশ্যে SMS টেমপ্লেট' as description,
    m.id as madrasa_id,
    u.id as created_by,
    true as is_active,
    CURRENT_TIMESTAMP as created_at,
    CURRENT_TIMESTAMP as updated_at
FROM "madrasas" m
JOIN "users" u ON u.madrasa_id = m.id AND u.role = 'madrasa_principal'
WHERE m.is_active = true
ON CONFLICT ("name", "madrasa_id") DO NOTHING;
