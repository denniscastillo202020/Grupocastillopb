import { exportToPdf } from "@/lib/pdf";

interface PreviewModalProps {
  title: string;
  html: string;
  filename: string;
  onClose: () => void;
  onToast: (msg: string, type: 'success' | 'error') => void;
}

export function PreviewModal({ title, html, filename, onClose, onToast }: PreviewModalProps) {
  const handleSavePdf = async () => {
    try {
      await exportToPdf(html, filename);
      onClose();
      onToast('PDF guardado exitosamente', 'success');
    } catch {
      onClose();
      onToast('Error al guardar PDF', 'error');
    }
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
            onClick={handleSavePdf}
            className="bg-[#0A6ED1] text-white border-none px-5 py-2.5 text-sm font-bold cursor-pointer rounded transition-colors hover:bg-[#0854A1]"
            data-testid="button-preview-save-pdf"
          >
            Guardar PDF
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
