"use server";

import db from "@/lib/db";
import { dateToDateKeyUtc } from "../_lib/dateKey";

export default async function getDescInfo(Id: string) {
  const notebooks = await db.notebookModel.findMany({
    orderBy: {
      createdAt: "desc",
    },
    take: 5,
    where: { userId: Id },
  });

  const notes = await db.noteModel.findMany({
    orderBy: {
      createdAt: "desc",
    },
    take: 5,
    where: {
      notebookId: {
        in: notebooks.map((notebook) => notebook.id),
      },
    },
  });

  const rawDiaryEntries = await db.diaryEntryModel.findMany({
    where: { userId: Id },
    select: {
      id: true,
      title: true,
      entryDate: true,
      Emotion: true,
    },
    orderBy: [{ entryDate: "desc" }, { createdAt: "desc" }],
    take: 3,
  });

  const diaryEntries = rawDiaryEntries.map((entry) => ({
    id: entry.id,
    title: entry.title,
    dateKey: dateToDateKeyUtc(entry.entryDate),
    Emotion: entry.Emotion,
  }));

  return { notes, notebooks, diaryEntries };
}