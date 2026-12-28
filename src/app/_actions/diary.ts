"use server";

import { auth } from "@/auth";
import db from "@/lib/db";
import { NoteEmotion } from "@prisma/client";
import { revalidatePath } from "next/cache";
import {
  dateToDateKeyUtc,
  getMaxAllowedServerDateKey,
  parseDateKeyToUtcDate,
} from "../_lib/dateKey";
import {
  editDiaryEntrySchema,
  FormDataEditDiaryEntry,
  FormDataNewDiaryEntry,
  newDiaryEntrySchema,
} from "../_schemas/diary";

export interface DiaryEntrySummary {
  id: string;
  title: string;
  image: string;
  Emotion: NoteEmotion;
  dateKey: string;
  createdAt: Date;
  updatedAt: Date;
}

export async function getDiaryEntriesForCalendar(): Promise<
  DiaryEntrySummary[]
> {
  const session = await auth();
  if (!session?.user?.id) {
    return [];
  }

  const rows = await db.diaryEntryModel.findMany({
    where: {
      userId: session.user.id,
    },
    select: {
      id: true,
      title: true,
      image: true,
      Emotion: true,
      entryDate: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: [{ entryDate: "desc" }, { createdAt: "desc" }],
  });

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    image: row.image,
    Emotion: row.Emotion,
    dateKey: dateToDateKeyUtc(row.entryDate),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }));
}

export async function createDiaryEntry(
  data: FormDataNewDiaryEntry
): Promise<DiaryEntrySummary> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Você precisa estar autenticado para criar uma nota.");
  }

  const parsed = newDiaryEntrySchema.parse(data);

  if (parsed.entryDate > getMaxAllowedServerDateKey()) {
    throw new Error("Não é possível adicionar notas em datas futuras.");
  }

  const emotion =
    NoteEmotion[parsed.NoteEmotion as keyof typeof NoteEmotion] ||
    NoteEmotion.NEUTRAL;

  const created = await db.diaryEntryModel.create({
    data: {
      title: parsed.title.trim(),
      image: parsed.image || "",
      Emotion: emotion,
      entryDate: parseDateKeyToUtcDate(parsed.entryDate),
      userId: session.user.id,
    },
    select: {
      id: true,
      title: true,
      image: true,
      Emotion: true,
      entryDate: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  revalidatePath("/Main/diary");
  revalidatePath("/Main", "layout");

  return {
    id: created.id,
    title: created.title,
    image: created.image,
    Emotion: created.Emotion,
    dateKey: dateToDateKeyUtc(created.entryDate),
    createdAt: created.createdAt,
    updatedAt: created.updatedAt,
  };
}

export async function editDiaryEntry(
  data: FormDataEditDiaryEntry & { entryId: string }
): Promise<void> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Você precisa estar autenticado para editar uma nota.");
  }

  const parsed = editDiaryEntrySchema.parse(data);
  const emotion =
    NoteEmotion[parsed.NoteEmotion as keyof typeof NoteEmotion] ||
    NoteEmotion.NEUTRAL;

  const result = await db.diaryEntryModel.updateMany({
    where: {
      id: data.entryId,
      userId: session.user.id,
    },
    data: {
      title: parsed.title.trim(),
      image: parsed.image || "",
      Emotion: emotion,
    },
  });

  if (result.count === 0) {
    throw new Error("Registro do diário não encontrado.");
  }

  revalidatePath("/Main/diary");
  revalidatePath(`/Main/diary/${data.entryId}`);
  revalidatePath("/Main", "layout");
}

export async function deleteDiaryEntry(entryId: string): Promise<void> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Você precisa estar autenticado para excluir uma nota.");
  }

  await db.diaryEntryModel.deleteMany({
    where: {
      id: entryId,
      userId: session.user.id,
    },
  });

  revalidatePath("/Main/diary");
  revalidatePath("/Main", "layout");
}

export async function saveDiaryContent({
  entryId,
  content,
}: {
  entryId: string;
  content: string;
}): Promise<void> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Você precisa estar autenticado para salvar esta nota.");
  }

  const result = await db.diaryEntryModel.updateMany({
    where: {
      id: entryId,
      userId: session.user.id,
    },
    data: {
      content,
    },
  });

  if (result.count === 0) {
    throw new Error("Registro do diário não encontrado.");
  }

  revalidatePath(`/Main/diary/${entryId}`);
}
