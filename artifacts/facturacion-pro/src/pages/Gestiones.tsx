import { useState, useEffect } from "react";
import { SavedDocument } from "@/lib/types";
import { loadGestiones, deleteGestion, clearGestiones } from "@/lib/storage";

interface GestionesProps {
  onGoHome: () => void;
  onLoadDocument: (doc: SavedDocument) => void;
  onToast: (msg: string, type: 'success' | 'error') => void;
}

export function Gestiones({ onGoHome, onLoadDocument, onToast }: GestionesProps) {
  const [list, setList] = useState<SavedDocument[]>([]);

  useEffect(() => {
    setList(loadGestiones());
  }, []);

  const handleDelete = (id: number) => {
    if (!confirm('¿Eliminar esta gestión?')) return;
    deleteGestion(id);
    setList(loadGestiones());
    onToast('Gestión eliminada', 'success');
  };

  const handleClearAll = () => {
    if (!confirm('¿Vaciar todas las gestiones? Esta acción no se puede deshacer.')) return;
    clearGestiones();
    setList([]);
    onToast('Todas las gestiones eliminadas', 'success');
  };

  return (
    <div>
      {/* Header */}
      <div className="bg-white border-b border-[#D9D9D9] px-5 py-4 flex items-center gap-4 sticky top-0 z-[100] shadow-sm">
        <button
          onClick={onGoHome}
          className="flex items-center gap-1.5 px-4 py-2 bg-transparent text-[#0A6ED1] border-[1.5px] border-[#0A6ED1] text-[13px] font-semibold cursor-pointer rounded transition-all hover:bg-[#0A6ED1] hover:text-white"
          data-testid="button-back-gestiones"
        >
          ← Volver
        </button>
        <h2 className="text-lg font-bold text-[#223548] flex-1">📁 Gestiones Guardadas</h2>
        <span className="bg-[#F5F6F7] px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#6A6D70] border border-[#D9D9D9]" data-testid="gestiones-count">
          {list.length} documento{list.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Sub-header */}
      <div className="flex justify-between items-center px-5 py-4 border-b border-[#D9D9D9] bg-white">
        <h3 className="text-base font-bold text-[#223548]">Historial de documentos</h3>
        <button
          onClick={handleClearAll}
          className="bg-white border-[1.5px] border-[#BB0000] px-4 py-2 text-xs font-bold cursor-pointer rounded text-[#BB0000] transition-colors hover:bg-red-50"
          data-testid="button-clear-all-gestiones"
        >
          🗑️ Vaciar todo
        </button>
      </div>

      {/* List */}
      <div className="px-5 py-5">
        {list.length === 0 ? (
          <div className="text-center py-16 text-[#6A6D70] text-sm bg-white rounded-lg border border-dashed border-[#D9D9D9]" data-testid="empty-gestiones">
            No hay gestiones guardadas aún
          </div>
        ) : (
          <>
            <h2 className="text-[12px] font-bold uppercase tracking-[1.5px] text-[#6A6D70] mb-4">Documentos guardados</h2>
            {list.map(doc => {
              const fecha = new Date(doc.savedAt).toLocaleString('es-HN');
              const isFactura = doc.type === 'factura';
              return (
                <div
                  key={doc.id}
                  className="bg-white border border-[#D9D9D9] rounded-lg px-5 py-4 mb-3 flex justify-between items-center transition-all shadow-sm hover:shadow-md hover:-translate-y-px hover:border-[#0A6ED1] active:bg-gray-50 flex-wrap gap-3"
                  data-testid={`gestion-card-${doc.id}`}
                >
                  <div>
                    <h4 className="text-[15px] font-bold mb-1 text-[#223548]">
                      {doc.num || 'Sin número'} — {doc.cliente || 'Sin cliente'}
                    </h4>
                    <p className="text-xs text-[#6A6D70]">{fecha} | Total: {doc.total}</p>
                  </div>
                  <span className={`text-[11px] font-bold uppercase px-3 py-1 rounded-full tracking-wider ${isFactura ? 'bg-[#E8F5E9] text-[#107E3E]' : 'bg-[#FFF3E0] text-[#E9730C]'}`}>
                    {isFactura ? 'FACTURA' : 'COTIZACIÓN'}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => onLoadDocument(doc)}
                      className="bg-white border-[1.5px] border-[#D9D9D9] px-3.5 py-2 text-xs font-bold cursor-pointer rounded transition-all text-[#223548] hover:border-[#0A6ED1] hover:text-[#0A6ED1] hover:bg-blue-50"
                      data-testid={`button-open-gestion-${doc.id}`}
                    >
                      📂 ABRIR
                    </button>
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="bg-white border-[1.5px] border-[#BB0000] px-3.5 py-2 text-xs font-bold cursor-pointer rounded transition-colors text-[#BB0000] hover:bg-red-50"
                      data-testid={`button-delete-gestion-${doc.id}`}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}
