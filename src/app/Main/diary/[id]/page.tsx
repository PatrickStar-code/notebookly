import { auth } from "@/auth";
import { notFound, redirect } from "next/navigation";
import db from "@/lib/db";
import Editor from "@/app/_components/editor";
import { dateToDateKeyUtc, formatDateKeyPtBr } from "@/app/_lib/dateKey";

export default async function DiaryEntryPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await auth();
  if (!session?.user?.id) {
    return redirect("/");
  }

  const entry = await db.diaryEntryModel.findFirst({
    where: {
      id: params.id,
      userId: session.user.id,
    },
  });

  if (!entry) {
    notFound();
  }

  const dateKey = dateToDateKeyUtc(entry.entryDate);

  return (
    <div className="py-2">
      <Editor
        note={entry}
        saveTarget="diary"
        backHref={`/Main/diary?date=${dateKey}`}
        backLabel="Voltar ao Diário"
        dateLabel={`Diário de ${formatDateKeyPtBr(dateKey)}`}
      />
    </div>
  );
}
