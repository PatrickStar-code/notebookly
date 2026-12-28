import { auth } from "@/auth";
import { notFound, redirect } from "next/navigation";
import Editor from "@/app/_components/editor";
import db from "@/lib/db";

export default async function NotesPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await auth();
  if (!session?.user?.id) {
    return redirect("/");
  }

  const note = await db.noteModel.findFirst({
    where: {
      id: params.id,
      notebook: {
        userId: session.user.id,
      },
    },
    include: { notebook: true },
  });

  if (!note) {
    notFound();
  }

  return (
    <div className="py-2">
      <Editor
        note={note}
        notebookTitle={note.notebook?.title}
        notebookTheme={{
          coverColor: note.notebook.coverColor,
          accentColor: note.notebook.accentColor,
          icon: note.notebook.icon,
        }}
      />
    </div>
  );
}
