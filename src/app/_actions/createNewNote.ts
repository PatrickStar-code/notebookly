"use server";

import { auth } from "@/auth";
import db from "@/lib/db";
import { revalidatePath } from "next/cache";
import { FormDataNewNote } from "../_schemas/note";

export default async function CreateNewNote(
  data: FormDataNewNote & { NotebookId: string }
) {
  const session = await auth();

  if (!session) {
    return null;
  }

  const note = await db.noteModel.create({
    data: {
      title: data.title,
      image: data.image || "",
      notebookId: data.NotebookId,
    },
  });

  revalidatePath("/Main");
  revalidatePath(`/Main/notebook/${data.NotebookId}`);
  return note;
}
