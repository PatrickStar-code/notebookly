"use server";

import { auth } from "@/auth";
import db from "@/lib/db";

export default async function getNotesAndNameNoteboock(notebookId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return { notes: [], notebook: null };
  }

  const notebook = await db.notebookModel.findFirst({
    where: {
      id: notebookId,
      userId: session.user.id,
    },
  });

  if (!notebook) {
    return { notes: [], notebook: null };
  }

  const notes = await db.noteModel.findMany({
    where: {
      notebookId: notebook.id,
    },
    orderBy: [{ isPinned: "desc" }, { updatedAt: "desc" }],
  });

  return { notes, notebook };
}
