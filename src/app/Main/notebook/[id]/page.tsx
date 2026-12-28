import { notFound } from "next/navigation";
import getNotes from "@/app/_actions/getNotes";
import NotebookDetailContent from "@/app/_components/notebookDetailContent";

export default async function NotesPage({
  params,
}: {
  params: { id: string };
}) {
  const data = await getNotes(params.id);

  if (!data.notebook) {
    notFound();
  }

  return (
    <NotebookDetailContent notebook={data.notebook} notes={data.notes} />
  );
}
