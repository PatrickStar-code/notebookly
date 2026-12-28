-- CreateTable
CREATE TABLE "DiaryEntryModel" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "image" TEXT NOT NULL DEFAULT '',
    "content" TEXT NOT NULL DEFAULT '',
    "Emotion" "NoteEmotion" NOT NULL DEFAULT 'NEUTRAL',
    "entryDate" DATE NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DiaryEntryModel_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DiaryEntryModel_userId_entryDate_idx" ON "DiaryEntryModel"("userId", "entryDate" DESC);

-- CreateIndex
CREATE INDEX "DiaryEntryModel_userId_createdAt_idx" ON "DiaryEntryModel"("userId", "createdAt" DESC);

-- AddForeignKey
ALTER TABLE "DiaryEntryModel" ADD CONSTRAINT "DiaryEntryModel_userId_fkey" FOREIGN KEY ("userId") REFERENCES "UserModel"("id") ON DELETE CASCADE ON UPDATE CASCADE;
