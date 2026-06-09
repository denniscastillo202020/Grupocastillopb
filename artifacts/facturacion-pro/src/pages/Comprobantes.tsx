import { useState, useEffect, useRef } from "react";
import { Comprobante } from "@/lib/types";
import {
  loadComprobantes,
  addComprobante,
  deleteComprobante,
  getClienteNames,
} from "@/lib/storage";

interface ComprobantesProps {
  onGoHome: () => void;
  onToast: (msg: string, type: 'success' | 'error' | 'default') => void;
}

const today = () => new Date().toISOString().split('T')[0];
const MAX_FILE_BYTES = 3 * 1024 * 1024; // 3 MB

export function Comprobantes({ onGoHome, onToast }: ComprobantesProps) {
  const [comprobantes, setComprobantes] = useState<Comprobante[]>([]);
  const [clienteNames, setClienteNames] = useState<string[]>([]);
  const [selectedCliente, setSelectedCliente] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [formCliente, setFormCliente] = useState('');
  const [formFecha, setFormFecha] = useState(today());
  const [formMonto, setFormMonto] = useState('');
  const [formConcepto, setFormConcepto] = useState('');
  const [formFile, setFormFile] = useState<{ name: string; dataUrl: string; tipo: string } | null>(null);
  const [loadingFile, setLoadingFile] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const reload = () => {
    setComprobantes(loadComprobantes());
    setClienteNames(getClienteNames());
  };

  useEffect(() => { reload(); }, []);

  // Clientes únicos que tienen comprobantes
  const clientesConComprobantes = [...new Set(comprobantes.map(c => c.clienteNombre))].sort((a, b) =>
    a.localeCompare(b)
  );

  const comprobantesDelCliente = selectedCliente
    ? comprobantes.filter(c => c.clienteNombre === selectedCliente)
    : [];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      onToast(`El archivo es muy grande (máx. 3 MB). Este mide ${(file.size / 1024 / 1024).toFixed(1)} MB.`, 'error');
      e.target.value = '';
      return;
    }
    setLoadingFile(true);
    const reader = new FileReader();
    reader.onload = (ev) => {
      setFormFile({ name: file.name, dataUrl: ev.target?.result as string, tipo: file.type });
      setLoadingFile(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = () => {
    const cliente = (formCliente || selectedCliente || '').trim();
    if (!cliente) { onToast('Ingresa el nombre del cliente', 'error'); return; }
    if (!formMonto.trim()) { onToast('Ingresa el monto del pago', 'error'); return; }
    try {
      addComprobante({
        clienteNombre: cliente,
        fecha: formFecha,
        monto: formMonto.trim(),
        concepto: formConcepto.trim(),
        archivoNombre: formFile?.name,
        archivoDataUrl: formFile?.dataUrl,
        archivoTipo: formFile?.tipo,
      });
      reload();
      setShowForm(false);
      setFormCliente('');
      setFormFecha(today());
      setFormMonto('');
      setFormConcepto('');
      setFormFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (!selectedCliente) setSelectedCliente(cliente);
      onToast('Comprobante guardado correctamente', 'success');
    } catch {
      onToast('No se pudo guardar. Puede que el almacenamiento esté lleno.', 'error');
    }
  };

  const handleDelete = (id: number) => {
    if (!confirm('¿Eliminar este comprobante?')) return;
    deleteComprobante(id);
    reload();
    onToast('Comprobante eliminado', 'default');
  };

  const handleViewFile = (c: Comprobante) => {
    if (!c.archivoDataUrl) return;
    const win = window.open('', '_blank');
    if (!win) return;
    if (c.archivoTipo?.startsWith('image/')) {
      win.document.write(`<html><body style="margin:0;background:#000;display:flex;align-items:center;justify-content:center;min-height:100vh;">
        <img src="${c.archivoDataUrl}" style="max-width:100%;max-height:100vh;object-fit:contain;">
      </body></html>`);
    } else {
      win.location.href = c.archivoDataUrl;
    }
  };

  const formatFecha = (f: string) =>
    new Date(f + 'T12:00:00').toLocaleDateString('es-HN', { day: '2-digit', month: 'short', year: 'numeric' });

  const fileIcon = (tipo?: string) => {
    if (!tipo) return '📎';
    if (tipo.startsWith('image/')) return '🖼️';
    if (tipo === 'application/pdf') return '📄';
    return '📎';
  };

  return (
    <div className="min-h-screen bg-[#F5F6F7]">
      {/* Header */}
      <div className="bg-white border-b border-[#D9D9D9] px-5 py-4 flex items-center gap-4 sticky top-0 z-[100] shadow-sm">
        <button
          onClick={selectedCliente ? () => setSelectedCliente(null) : onGoHome}
          className="flex items-center gap-1.5 px-4 py-2 bg-transparent text-[#0A6ED1] border-[1.5px] border-[#0A6ED1] text-[13px] font-semibold cursor-pointer rounded transition-all hover:bg-[#0A6ED1] hover:text-white"
        >
          ← {selectedCliente ? 'Clientes' : 'Volver'}
        </button>
        <div className="flex-1">
          <h2 className="text-lg font-bold text-[#223548]">
            {selectedCliente ? selectedCliente : '📎 Comprobantes de Pago'}
          </h2>
          {selectedCliente && (
            <p className="text-xs text-[#6A6D70]">{comprobantesDelCliente.length} comprobante{comprobantesDelCliente.length !== 1 ? 's' : ''}</p>
          )}
        </div>
        <button
          onClick={() => {
            setFormCliente(selectedCliente || '');
            setShowForm(true);
          }}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-[#0A6ED1] text-white text-[13px] font-bold rounded cursor-pointer hover:bg-[#0854A1] transition-all"
        >
          + Agregar
        </button>
      </div>

      <div className="max-w-[860px] mx-auto px-5 py-6">

        {/* ── Vista: lista de clientes ── */}
        {!selectedCliente && (
          <>
            {clientesConComprobantes.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-5xl mb-4">📂</div>
                <p className="text-[#6A6D70] font-semibold mb-1">No hay comprobantes aún</p>
                <p className="text-[13px] text-[#6A6D70]">Pulsa "+ Agregar" para subir el primer comprobante de pago</p>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-[1.5px] text-[#6A6D70] mb-4">
                  Carpetas de clientes — {clientesConComprobantes.length} cliente{clientesConComprobantes.length !== 1 ? 's' : ''}
                </p>
                {clientesConComprobantes.map(nombre => {
                  const lista = comprobantes.filter(c => c.clienteNombre === nombre);
                  const ultimo = lista[0];
                  return (
                    <div
                      key={nombre}
                      onClick={() => setSelectedCliente(nombre)}
                      className="bg-white border border-[#D9D9D9] rounded-lg px-5 py-4 cursor-pointer flex items-center gap-4 hover:shadow-md hover:-translate-y-px transition-all group"
                    >
                      <div className="w-12 h-12 bg-[#E8F0FE] rounded-lg flex items-center justify-center text-2xl flex-shrink-0">📁</div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-[#223548] truncate">{nombre}</p>
                        <p className="text-[12px] text-[#6A6D70]">
                          {lista.length} comprobante{lista.length !== 1 ? 's' : ''}
                          {ultimo && ` · Último: ${formatFecha(ultimo.fecha)}`}
                        </p>
                      </div>
                      <div className="text-[#6A6D70] opacity-0 group-hover:opacity-100 transition-opacity text-xl">→</div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* ── Vista: comprobantes de un cliente ── */}
        {selectedCliente && (
          <>
            {comprobantesDelCliente.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-4xl mb-3">📂</div>
                <p className="text-[#6A6D70]">Sin comprobantes aún para este cliente</p>
              </div>
            ) : (
              <div className="space-y-3">
                {comprobantesDelCliente.map(c => (
                  <div key={c.id} className="bg-white border border-[#D9D9D9] rounded-lg px-5 py-4 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#0A6ED1] bg-blue-50 px-2 py-0.5 rounded">
                            {formatFecha(c.fecha)}
                          </span>
                          <span className="text-base font-extrabold text-[#107E3E]">L. {c.monto}</span>
                        </div>
                        {c.concepto && (
                          <p className="text-[13px] text-[#223548] font-medium mb-2">{c.concepto}</p>
                        )}
                        {c.archivoNombre && (
                          <button
                            onClick={() => handleViewFile(c)}
                            className="flex items-center gap-1.5 text-[12px] text-[#0A6ED1] hover:underline font-semibold"
                          >
                            <span>{fileIcon(c.archivoTipo)}</span>
                            <span className="truncate max-w-[260px]">{c.archivoNombre}</span>
                            <span className="text-[10px] text-[#6A6D70]">Ver →</span>
                          </button>
                        )}
                        {!c.archivoNombre && (
                          <p className="text-[12px] text-[#B0B3B8] italic">Sin archivo adjunto</p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="flex-shrink-0 text-[#BB0000] text-[13px] font-bold px-3 py-1.5 border border-[#BB0000]/30 rounded hover:bg-red-50 transition-all"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Modal: Agregar comprobante ── */}
      {showForm && (
        <div className="fixed inset-0 bg-[#223548]/80 z-[3000] flex items-end sm:items-center justify-center p-4">
          <div className="bg-white w-full max-w-[480px] rounded-xl shadow-2xl overflow-hidden">
            <div className="px-6 py-5 border-b border-[#D9D9D9] flex justify-between items-center">
              <h3 className="font-bold text-[#223548] text-base">Agregar Comprobante</h3>
              <button onClick={() => setShowForm(false)} className="text-[#6A6D70] text-xl leading-none hover:text-[#223548]">✕</button>
            </div>
            <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">

              {/* Cliente */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6A6D70] mb-1.5">Cliente *</label>
                <input
                  list="clientes-list"
                  value={formCliente}
                  onChange={e => setFormCliente(e.target.value)}
                  placeholder="Nombre del cliente"
                  className="w-full border-[1.5px] border-[#D9D9D9] rounded px-3 py-2.5 text-sm text-[#223548] font-semibold outline-none focus:border-[#0A6ED1]"
                />
                <datalist id="clientes-list">
                  {clienteNames.map(n => <option key={n} value={n} />)}
                </datalist>
              </div>

              {/* Fecha y Monto */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6A6D70] mb-1.5">Fecha *</label>
                  <input
                    type="date"
                    value={formFecha}
                    onChange={e => setFormFecha(e.target.value)}
                    className="w-full border-[1.5px] border-[#D9D9D9] rounded px-3 py-2.5 text-sm text-[#223548] font-semibold outline-none focus:border-[#0A6ED1]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6A6D70] mb-1.5">Monto (L.) *</label>
                  <input
                    type="text"
                    value={formMonto}
                    onChange={e => setFormMonto(e.target.value)}
                    placeholder="0.00"
                    className="w-full border-[1.5px] border-[#D9D9D9] rounded px-3 py-2.5 text-sm text-[#223548] font-semibold outline-none focus:border-[#0A6ED1]"
                  />
                </div>
              </div>

              {/* Concepto */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6A6D70] mb-1.5">Concepto / descripción</label>
                <input
                  type="text"
                  value={formConcepto}
                  onChange={e => setFormConcepto(e.target.value)}
                  placeholder="Ej: Pago parcial factura F-0012, Anticipo..."
                  className="w-full border-[1.5px] border-[#D9D9D9] rounded px-3 py-2.5 text-sm text-[#223548] outline-none focus:border-[#0A6ED1]"
                />
              </div>

              {/* Archivo */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6A6D70] mb-1.5">
                  Comprobante (imagen o PDF · máx. 3 MB)
                </label>
                {formFile ? (
                  <div className="border-[1.5px] border-[#107E3E] bg-[#E8F5E9] rounded px-3 py-3 flex items-center gap-2">
                    <span className="text-xl">{fileIcon(formFile.tipo)}</span>
                    <span className="text-[12px] font-semibold text-[#107E3E] flex-1 truncate">{formFile.name}</span>
                    <button onClick={() => { setFormFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                      className="text-[#BB0000] text-xs font-bold">✕ Quitar</button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#D9D9D9] rounded-lg px-4 py-6 cursor-pointer hover:border-[#0A6ED1] hover:bg-blue-50 transition-all">
                    {loadingFile ? (
                      <span className="text-[#6A6D70] text-sm">Cargando...</span>
                    ) : (
                      <>
                        <span className="text-3xl mb-2">📎</span>
                        <span className="text-[13px] font-semibold text-[#0A6ED1]">Subir archivo</span>
                        <span className="text-[11px] text-[#6A6D70] mt-1">Imagen o PDF · máx. 3 MB</span>
                      </>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>
            <div className="px-6 py-4 border-t border-[#D9D9D9] flex gap-3">
              <button
                onClick={handleSubmit}
                className="flex-1 py-3 bg-[#0A6ED1] text-white font-bold text-sm rounded hover:bg-[#0854A1] transition-all"
              >
                💾 Guardar Comprobante
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="px-5 py-3 bg-white border-[1.5px] border-[#D9D9D9] text-[#223548] font-semibold text-sm rounded hover:border-[#0A6ED1] transition-all"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
