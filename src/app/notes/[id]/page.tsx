import NoteDetailClient from "@/components/notes/NoteDetailClient";
export default function NoteDetailPage({ params }: { params: { id: string } }) {
  return <NoteDetailClient noteId={params.id} />;
}
