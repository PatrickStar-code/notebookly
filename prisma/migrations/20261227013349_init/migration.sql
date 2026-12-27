-- CreateEnum
CREATE TYPE "NoteEmotion" AS ENUM ('HAPPY', 'SAD', 'EXCITED', 'ANXIOUS', 'CALM', 'GRATEFUL', 'TIRED', 'MOTIVATED', 'FRUSTRATED', 'LONELY', 'PROUD', 'RELAXED', 'INSPIRED', 'CONFUSED', 'NOSTALGIC', 'ANGRY', 'BORED', 'STRESSED', 'HOPEFUL', 'CURIOUS', 'NEUTRAL');

-- CreateTable
CREATE TABLE "UserModel" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "image" TEXT,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserModel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NotebookModel" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "image" TEXT NOT NULL DEFAULT '',
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NotebookModel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NoteModel" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "image" TEXT NOT NULL DEFAULT '',
    "content" TEXT NOT NULL DEFAULT '',
    "Emotion" "NoteEmotion" NOT NULL DEFAULT 'NEUTRAL',
    "notebookId" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NoteModel_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "UserModel_email_key" ON "UserModel"("email");

-- CreateIndex
CREATE INDEX "NotebookModel_userId_createdAt_idx" ON "NotebookModel"("userId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "NoteModel_notebookId_createdAt_idx" ON "NoteModel"("notebookId", "createdAt" DESC);

-- AddForeignKey
ALTER TABLE "NotebookModel" ADD CONSTRAINT "NotebookModel_userId_fkey" FOREIGN KEY ("userId") REFERENCES "UserModel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NoteModel" ADD CONSTRAINT "NoteModel_notebookId_fkey" FOREIGN KEY ("notebookId") REFERENCES "NotebookModel"("id") ON DELETE CASCADE ON UPDATE CASCADE;
