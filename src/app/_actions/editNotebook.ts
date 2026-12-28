"use server";

import { auth } from "@/auth";
import db from "@/lib/db";
import { revalidatePath } from "next/cache";
import { editNotebookSchema, FormDataEdit } from "../_schemas/notebook";

export default async function EditNotebook(
  data: FormDataEdit & { NotebookId: string }
) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Você precisa estar autenticado para editar um caderno.");
  }

  const parsed = editNotebookSchema.parse(data);

  const result = await db.notebookModel.updateMany({
    where: {
      id: data.NotebookId,
      userId: session.user.id,
    },
    data: {
      title: parsed.title.trim(),
      description: parsed.description?.trim() || "",
      image: parsed.image || "",
      coverColor: parsed.coverColor,
      accentColor: parsed.accentColor,
      coverStyle: parsed.coverStyle,
      icon: parsed.icon,
      category: parsed.category?.trim() || "",
    },
  });

  if (result.count === 0) {
    throw new Error("Caderno não encontrado.");
  }

  revalidatePath("/Main");
  revalidatePath(`/Main/notebook/${data.NotebookId}`);
  revalidatePath("/Main", "layout");
}
