import Editor from "@/app/_components/editor";
import db from "@/lib/db";
import { ToastContainer } from "react-toastify";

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
    <>
      <div className="py-2">
        <Editor note={note} notebookTitle={note.notebook?.title} />
      </div>
      <ToastContainer
        position="bottom-left"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </>
  );
}
