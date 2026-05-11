import { useState } from "react";
import DocumentTable from "../components/DocumentTable.jsx";
import AddDocumentModal from "../components/AddDocumentModal.jsx";
import { useStore } from "../store/store.js";

export default function Documents() {
  const documents = useStore((s) => s.documents);
  const [addOpen, setAddOpen] = useState(false);

  return (
    <div className="space-y-4">
      <DocumentTable documents={documents} onAdd={() => setAddOpen(true)} />
      {addOpen && <AddDocumentModal onClose={() => setAddOpen(false)} />}
    </div>
  );
}
