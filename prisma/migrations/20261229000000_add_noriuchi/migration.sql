-- AlterTable
ALTER TABLE "Play" ADD COLUMN     "noriuchiId" TEXT;

-- CreateTable
CREATE TABLE "Noriuchi" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "playDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "settledAt" TIMESTAMP(3),
    "ownerId" TEXT,

    CONSTRAINT "Noriuchi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NoriuchiMember" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "noriuchiId" TEXT NOT NULL,
    "userId" TEXT,
    "name" TEXT,
    "investment" INTEGER,
    "payout" INTEGER,
    "share" INTEGER,

    CONSTRAINT "NoriuchiMember_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Noriuchi_code_key" ON "Noriuchi"("code");

-- CreateIndex
CREATE INDEX "NoriuchiMember_userId_idx" ON "NoriuchiMember"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "NoriuchiMember_noriuchiId_userId_key" ON "NoriuchiMember"("noriuchiId", "userId");

-- CreateIndex
CREATE INDEX "Play_noriuchiId_idx" ON "Play"("noriuchiId");

-- AddForeignKey
ALTER TABLE "Play" ADD CONSTRAINT "Play_noriuchiId_fkey" FOREIGN KEY ("noriuchiId") REFERENCES "Noriuchi"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Noriuchi" ADD CONSTRAINT "Noriuchi_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoriuchiMember" ADD CONSTRAINT "NoriuchiMember_noriuchiId_fkey" FOREIGN KEY ("noriuchiId") REFERENCES "Noriuchi"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoriuchiMember" ADD CONSTRAINT "NoriuchiMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

