"use server";

import { auth } from "@/auth";
import db from "@/lib/db";
import { revalidatePath } from "next/cache";
import { FormDataEditNote } from "../_schemas/note";

export default async function EditNote(
  data: FormDataEditNote & { NotebookId: string }
) {
  const session = await auth();

  if (!session) {
    return null;
  }

  const note = await db.noteModel.update({
    data: {
      title: data.title,
      image: data.image,
    },
    where: {
      id: data.NotebookId,
    },
  });

  revalidatePath("/Main");
  revalidatePath(`/Main/notebook/${note.notebookId}`);
  return note;
}
