-- CreateIndex
CREATE INDEX "Record_playId_createdAt_idx" ON "Record"("playId", "createdAt");

-- CreateIndex
CREATE INDEX "Play_userId_idx" ON "Play"("userId");
