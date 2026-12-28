"use server";

import { auth } from "@/auth";
import db from "@/lib/db";
import { FormDataNewNotebook, newNotebookSchema } from "../_schemas/notebook";
import { revalidatePath } from "next/cache";

export default async function CreateNewNotebook(data: FormDataNewNotebook) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Você precisa estar autenticado para criar um caderno.");
  }

  const parsed = newNotebookSchema.parse(data);

  const notebook = await db.notebookModel.create({
    data: {
      title: parsed.title.trim(),
      description: parsed.description?.trim() || "",
      image: parsed.image || "",
      coverColor: parsed.coverColor,
      accentColor: parsed.accentColor,
      coverStyle: parsed.coverStyle,
      icon: parsed.icon,
      category: parsed.category?.trim() || "",
      userId: session.user.id,
    },
  });

  revalidatePath("/Main");
  revalidatePath("/Main", "layout");
  return notebook;
}
