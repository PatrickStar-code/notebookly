"use server";

import { auth } from "@/auth";
import db from "@/lib/db";
import { revalidatePath } from "next/cache";

export default async function saveContentNote({
  content,
  noteId,
  title,
}: {
  content: string;
  noteId: string;
  title?: string;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Você precisa estar autenticado para salvar esta nota.");
  }

  const existing = await db.noteModel.findFirst({
    where: {
      id: noteId,
      notebook: {
        userId: session.user.id,
      },
    },
    select: { id: true, notebookId: true },
  });

  if (!existing) {
    throw new Error("Nota não encontrada.");
  }

  const trimmedTitle = title?.trim();
  const note = await db.noteModel.update({
    where: { id: noteId },
    data: {
      content,
      ...(trimmedTitle ? { title: trimmedTitle } : {}),
    },
  });

  revalidatePath(`/Main/note/${noteId}`);
  revalidatePath(`/Main/notebook/${existing.notebookId}`);
  revalidatePath("/Main/note");
  return note;
}
