-- AlterTable
ALTER TABLE "NoteModel" ADD COLUMN     "isPinned" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "NotebookModel" ADD COLUMN     "accentColor" TEXT NOT NULL DEFAULT '#0284c7',
ADD COLUMN     "category" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "coverColor" TEXT NOT NULL DEFAULT '#f59e0b',
ADD COLUMN     "coverStyle" TEXT NOT NULL DEFAULT 'classic',
ADD COLUMN     "description" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "icon" TEXT NOT NULL DEFAULT 'book';

-- CreateIndex
CREATE INDEX "NoteModel_notebookId_isPinned_updatedAt_idx" ON "NoteModel"("notebookId", "isPinned" DESC, "updatedAt" DESC);
