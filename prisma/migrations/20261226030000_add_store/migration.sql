-- CreateTable
CREATE TABLE "Store" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Store_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Store_name_key" ON "Store"("name");

-- AlterTable
ALTER TABLE "Play" ADD COLUMN     "storeId" TEXT;

-- 入力済みの店舗名を、登録済みの店舗として引き継ぐ
INSERT INTO "Store" ("id", "name")
SELECT gen_random_uuid()::text, s."store"
FROM (SELECT DISTINCT "store" FROM "Play" WHERE "store" IS NOT NULL) s;

UPDATE "Play" SET "storeId" = s."id" FROM "Store" s WHERE "Play"."store" = s."name";

-- AlterTable
ALTER TABLE "Play" DROP COLUMN "store";

-- AddForeignKey
ALTER TABLE "Play" ADD CONSTRAINT "Play_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE SET NULL ON UPDATE CASCADE;
