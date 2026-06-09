import { printDocument } from "@/lib/pdf";

interface PreviewModalProps {
  title: string;
  html: string;
  docTitle: string;
  onClose: () => void;
}

export function PreviewModal({ title, html, docTitle, onClose }: PreviewModalProps) {
  const handlePrint = () => {
    printDocument(html, docTitle);
  };

  return (
    <div
      className="fixed inset-0 bg-[#223548]/90 z-[3000] overflow-y-auto"
      data-testid="modal-preview"
    >
      <div className="sticky top-0 bg-white border-b border-[#D9D9D9] px-5 py-4 flex justify-between items-center z-10 shadow-sm">
        <h3 className="text-base font-bold text-[#223548]">{title}</h3>
        <div className="flex gap-2">
          <button
            onClick={handlePrint}
            className="bg-[#0A6ED1] text-white border-none px-5 py-2.5 text-sm font-bold cursor-pointer rounded transition-colors hover:bg-[#0854A1] flex items-center gap-2"
            data-testid="button-preview-print"
          >
            🖨️ Imprimir / Descargar PDF
          </button>
          <button
            onClick={onClose}
            className="bg-white text-[#223548] border-[1.5px] border-[#D9D9D9] px-5 py-2.5 text-sm font-bold cursor-pointer rounded transition-colors hover:border-[#0A6ED1] hover:text-[#0A6ED1]"
            data-testid="button-preview-close"
          >
            CERRAR
          </button>
        </div>
      </div>
      <div className="bg-white w-full max-w-[816px] mx-auto my-[30px] min-h-[1056px] px-[60px] py-[60px] pb-[80px] shadow-xl">
        <div dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </div>
  );
}
