import Editor from "@/app/_components/editor";
import db from "@/lib/db";

export default async function NotesPage({
  params,
}: {
  params: { id: string };
}) {
  const note = await db.noteModel.findUniqueOrThrow({
    where: { id: params.id },
    include: { notebook: true },
  });

  return (
    <div className="py-2">
      <Editor note={note} notebookTitle={note.notebook?.title} />
    </div>
  );
}
