-- AlterTable
ALTER TABLE "User" ADD COLUMN     "iconUpdatedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "UserIcon" (
    "userId" TEXT NOT NULL,
    "data" BYTEA NOT NULL,

    CONSTRAINT "UserIcon_pkey" PRIMARY KEY ("userId")
);

-- AddForeignKey
ALTER TABLE "UserIcon" ADD CONSTRAINT "UserIcon_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
