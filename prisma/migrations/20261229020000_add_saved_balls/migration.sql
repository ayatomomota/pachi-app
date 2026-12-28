-- CreateEnum
CREATE TYPE "RecordSource" AS ENUM ('CASH', 'BALLS', 'SAVED');

-- AlterTable
ALTER TABLE "Play" ADD COLUMN     "ballRate" DOUBLE PRECISION,
ADD COLUMN     "savedAdded" INTEGER,
ADD COLUMN     "savedUsed" INTEGER;

-- AlterTable
ALTER TABLE "Record" ADD COLUMN     "source" "RecordSource" NOT NULL DEFAULT 'CASH';

-- AlterTable
ALTER TABLE "Store" ADD COLUMN     "exchangeRate" DOUBLE PRECISION;

-- CreateTable
CREATE TABLE "SavedBalls" (
    "userId" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "base" INTEGER NOT NULL,

    CONSTRAINT "SavedBalls_pkey" PRIMARY KEY ("userId","storeId")
);

-- CreateIndex
CREATE INDEX "SavedBalls_storeId_idx" ON "SavedBalls"("storeId");

-- AddForeignKey
ALTER TABLE "SavedBalls" ADD CONSTRAINT "SavedBalls_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedBalls" ADD CONSTRAINT "SavedBalls_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "Store"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

