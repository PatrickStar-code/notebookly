"use server";

import { auth } from "@/auth";
import db from "@/lib/db";
import { revalidatePath } from "next/cache";

export default async function togglePinNote(noteId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Você precisa estar autenticado para fixar notas.");
  }

  const note = await db.noteModel.findFirst({
    where: {
      id: noteId,
      notebook: {
        userId: session.user.id,
      },
    },
    select: {
      id: true,
      isPinned: true,
      notebookId: true,
    },
  });

  if (!note) {
    throw new Error("Nota não encontrada.");
  }

  const updated = await db.noteModel.update({
    where: { id: note.id },
    data: { isPinned: !note.isPinned },
    select: { id: true, isPinned: true },
  });

  revalidatePath(`/Main/notebook/${note.notebookId}`);
  revalidatePath("/Main/note");
  return updated;
}
