import { useState, useEffect, useCallback, useRef } from "react";
import { v4 as uuid } from "uuid";
import { CompanyConfig, DocumentItem, SavedDocument } from "@/lib/types";
import { addGestion, saveDraft, loadDraft, clearDraft, getNextNum, bumpCounter } from "@/lib/storage";
import { buildPdfHtml, printDocument } from "@/lib/pdf";
import { ItemsTable } from "@/components/ItemsTable";
import { PreviewModal } from "@/components/PreviewModal";

const today = () => new Date().toISOString().split('T')[0];
const plus15 = () => { const d = new Date(); d.setDate(d.getDate() + 15); return d.toISOString().split('T')[0]; };
const newItem = (): DocumentItem => ({ id: uuid(), desc: '', qty: 1, price: 0 });
const footerDate = () => new Date().toLocaleString('es-HN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

interface CotizacionEditorProps {
  config: CompanyConfig;
  onGoHome: () => void;
  onConvertToFactura: (data: Partial<SavedDocument>) => void;
  onToast: (msg: string, type: 'success' | 'error' | 'default') => void;
  initialData?: Partial<SavedDocument> | null;
}

export function CotizacionEditor({ config, onGoHome, onConvertToFactura, onToast, initialData }: CotizacionEditorProps) {
  const initFromDraftOrProp = () => {
    if (initialData) return null;
    return loadDraft('cotizacion');
  };

  const draft = initFromDraftOrProp();

  const [num, setNum] = useState(draft?.num ?? getNextNum('cotizacion'));
  const [fecha, setFecha] = useState(draft?.fecha ?? today());
  const [vence, setVence] = useState(draft?.vence ?? plus15());
  const [cliente, setCliente] = useState(draft?.cliente ?? '');
  const [telefono, setTelefono] = useState(draft?.telefono ?? '');
  const [clienteRtn, setClienteRtn] = useState(draft?.clienteRtn ?? '');
  const [items, setItems] = useState<DocumentItem[]>(
    draft?.items?.length ? draft.items.map(i => ({ ...i, id: i.id || uuid() })) : [newItem()]
  );
  const [discDesc, setDiscDesc] = useState(draft?.discDesc ?? '');
  const [discVal, setDiscVal] = useState(draft?.discVal ?? '');
  const [preview, setPreview] = useState<{ html: string; docTitle: string } | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Apply initialData override (e.g. loaded from gestiones or converted)
  useEffect(() => {
    if (!initialData) return;
    setNum(initialData.num || getNextNum('cotizacion'));
    setFecha(initialData.fecha || today());
    setVence(initialData.vence || plus15());
    setCliente(initialData.cliente || '');
    setTelefono(initialData.telefono || '');
    setClienteRtn(initialData.clienteRtn || '');
    setDiscDesc(initialData.discDesc || '');
    setDiscVal(initialData.discVal || '');
    setItems(
      initialData.items?.length
        ? initialData.items.map(i => ({ ...i, id: i.id || uuid() }))
        : [newItem()]
    );
  }, [initialData]);

  // Auto-save draft on every change (debounced 500ms)
  const scheduleSave = useCallback((data: Parameters<typeof saveDraft>[1]) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveDraft('cotizacion', data), 500);
  }, []);

  useEffect(() => {
    scheduleSave({ num, fecha, vence, cliente, telefono, clienteRtn, discDesc, discVal, items });
  }, [num, fecha, vence, cliente, telefono, clienteRtn, discDesc, discVal, items, scheduleSave]);

  const calcTotal = useCallback(() => {
    const sub = items.reduce((s, i) => s + i.qty * i.price, 0);
    return sub + (parseFloat(discVal) || 0);
  }, [items, discVal]);

  const total = calcTotal();
  const disc = parseFloat(discVal) || 0;

  const handleItemChange = (id: string, field: keyof DocumentItem, value: string | number) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, [field]: value } : item));
  };
  const handleDeleteRow = (id: string) => {
    if (items.length <= 1) { onToast('Debe tener al menos un item', 'error'); return; }
    setItems(prev => prev.filter(i => i.id !== id));
  };
  const handleAddRow = () => setItems(prev => [...prev, newItem()]);
  const handleEnterLastCell = () => {
    const newRow = newItem();
    setItems(prev => [...prev, newRow]);
    setTimeout(() => { document.getElementById(`item-${newRow.id}-desc`)?.focus(); }, 10);
  };

  const buildDocData = () => ({
    type: 'cotizacion' as const,
    num, fecha, cliente, telefono, clienteRtn, vence, items,
    taxOn: false, discDesc, discVal, total, cfg: config, pagado: false,
  });

  const handlePreview = () => {
    setPreview({ html: buildPdfHtml(buildDocData()), docTitle: `Cotización ${num} — ${cliente || 'Sin cliente'}` });
  };

  const handlePrintDirect = () => {
    printDocument(buildPdfHtml(buildDocData()), `Cotización ${num} — ${cliente || 'Sin cliente'}`);
  };

  /** Guarda en gestiones, incrementa correlativo y limpia para nueva cotización */
  const handleFinalizar = () => {
    addGestion({
      type: 'cotizacion', num, fecha, cliente, telefono, clienteRtn,
      vence, discDesc, discVal, items, total: `L. ${total.toFixed(2)}`,
    });
    bumpCounter('cotizacion');
    clearDraft('cotizacion');
    const nextNum = getNextNum('cotizacion');
    setNum(nextNum);
    setFecha(today());
    setVence(plus15());
    setCliente('');
    setTelefono('');
    setClienteRtn('');
    setDiscDesc('');
    setDiscVal('');
    setItems([newItem()]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    onToast(`✅ Cotización ${num} guardada. Nueva: ${nextNum}`, 'success');
  };

  const handleConvert = () => {
    if (!confirm('¿Convertir cotización a factura? Se copiarán todos los datos.')) return;
    onConvertToFactura({ num: '', fecha, cliente, telefono, clienteRtn: '', items, discDesc, discVal });
  };

  const handleClear = () => {
    if (!confirm('¿Limpiar este documento? Se borrará también el borrador guardado.')) return;
    clearDraft('cotizacion');
    const nextNum = getNextNum('cotizacion');
    setNum(nextNum); setFecha(today()); setVence(plus15());
    setCliente(''); setTelefono(''); setClienteRtn('');
    setDiscDesc(''); setDiscVal(''); setItems([newItem()]);
    onToast('Documento limpiado', 'success');
  };

  const handleWhatsApp = () => {
    window.open('https://wa.me/?text=' + encodeURIComponent('Hola, te envío la cotización solicitada. Quedo atento a tus comentarios.'), '_blank');
  };

  return (
    <>
      {preview && (
        <PreviewModal title="Vista Previa — Cotización" html={preview.html} docTitle={preview.docTitle}
          onClose={() => setPreview(null)} />
      )}

      <div className="bg-white border-b border-[#D9D9D9] px-5 py-4 flex items-center gap-4 sticky top-0 z-[100] shadow-sm">
        <button onClick={onGoHome} className="flex items-center gap-1.5 px-4 py-2 bg-transparent text-[#0A6ED1] border-[1.5px] border-[#0A6ED1] text-[13px] font-semibold cursor-pointer rounded transition-all hover:bg-[#0A6ED1] hover:text-white" data-testid="button-back-cotizacion">← Volver</button>
        <h2 className="text-lg font-bold text-[#223548] flex-1">Nueva Cotización</h2>
        <span className="bg-[#E8F5E9] text-[#107E3E] text-[10px] font-bold px-2.5 py-1 rounded-full border border-[#107E3E]/20" title="El borrador se guarda automáticamente">✓ Guardando...</span>
      </div>

      <div className="max-w-[900px] mx-auto pb-10">
        <div className="px-5 pt-6">
          <div className="bg-white border border-[#D9D9D9] rounded-lg p-7 mb-5 shadow-sm">
            <div className="flex justify-between items-start mb-5 pb-4 border-b-[3px] border-[#0A6ED1]">
              <div className="w-[70px] h-[70px] rounded-full overflow-hidden flex items-center justify-center bg-white border-2 border-[#D9D9D9]">
                {config.logo ? <img src={config.logo} alt="Logo" className="max-w-full max-h-full object-contain" /> : <span className="text-2xl">🏢</span>}
              </div>
              <div className="bg-[#0A6ED1] text-white px-5 py-2 rounded text-sm font-bold tracking-widest">COTIZACIÓN</div>
            </div>

            <div className="mb-5">
              <h2 className="text-[22px] font-extrabold text-[#0A6ED1] mb-1">{config.name}</h2>
              <p className="text-[13px] text-[#6A6D70]">{config.address}</p>
              <p className="text-[13px] text-[#6A6D70]">Tel: {config.phone} | Email: {config.email}</p>
              <p className="text-[13px] text-[#6A6D70]">RTN: {config.rtn}</p>
            </div>

            <div className="text-right text-xl font-extrabold text-[#223548] mb-5">
              <input type="text" value={num} onChange={e => setNum(e.target.value)}
                className="text-right text-xl font-extrabold text-[#223548] bg-transparent border-b-2 border-dashed border-[#D9D9D9] outline-none focus:border-[#0A6ED1] px-2"
                placeholder="COT-0001" data-testid="input-cot-num" />
            </div>

            <div className="grid grid-cols-2 gap-3 mb-5 max-sm:grid-cols-1">
              {[
                { label: 'CLIENTE', value: cliente, setter: setCliente, id: 'cot-cliente', placeholder: 'Nombre del cliente' },
                { label: 'TELÉFONO', value: telefono, setter: setTelefono, id: 'cot-telefono', placeholder: '9999-9999' },
                { label: 'RTN CLIENTE', value: clienteRtn, setter: setClienteRtn, id: 'cot-rtn', placeholder: '00000000000000' },
              ].map(f => (
                <div key={f.id} className="border-[1.5px] border-[#D9D9D9] rounded px-3.5 py-3">
                  <label className="block text-[10px] font-bold text-[#6A6D70] uppercase tracking-[0.8px] mb-1.5">{f.label}</label>
                  <input type="text" value={f.value} onChange={e => f.setter(e.target.value)} placeholder={f.placeholder}
                    className="w-full border-none text-[15px] font-bold text-[#223548] bg-transparent outline-none placeholder-[#B0B3B8] placeholder-font-normal"
                    data-testid={`input-${f.id}`} />
                </div>
              ))}
              <div className="border-[1.5px] border-[#D9D9D9] rounded px-3.5 py-3">
                <label className="block text-[10px] font-bold text-[#6A6D70] uppercase tracking-[0.8px] mb-1.5">FECHA CREACIÓN</label>
                <input type="date" value={fecha} onChange={e => setFecha(e.target.value)}
                  className="w-full border-none text-[15px] font-bold text-[#223548] bg-transparent outline-none" data-testid="input-cot-fecha" />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 mb-5">
              <div className="border-[1.5px] border-[#D9D9D9] rounded px-3.5 py-3">
                <label className="block text-[10px] font-bold text-[#6A6D70] uppercase tracking-[0.8px] mb-1.5">VÁLIDO HASTA</label>
                <input type="date" value={vence} onChange={e => setVence(e.target.value)}
                  className="w-full border-none text-[15px] font-bold text-[#223548] bg-transparent outline-none" data-testid="input-cot-vence" />
              </div>
            </div>

            <ItemsTable items={items} onItemChange={handleItemChange} onDeleteRow={handleDeleteRow}
              onAddRow={handleAddRow} onEnterLastCell={handleEnterLastCell} />

            <div className="mb-4 p-4 bg-[#FFF8E1] border-[1.5px] border-dashed border-[#FFB300] rounded">
              <label className="block text-[11px] font-bold text-[#6A6D70] uppercase tracking-wider mb-2">💰 Descuento / Anticipo (use signo - para restar)</label>
              <div className="flex gap-2.5 max-sm:flex-col">
                <input type="text" value={discDesc} onChange={e => setDiscDesc(e.target.value)}
                  placeholder="Ej: Anticipo cliente, Descuento especial..."
                  className="flex-[2] px-3 py-2.5 border-[1.5px] border-[#D9D9D9] rounded text-[13px] outline-none focus:border-[#0A6ED1] focus:shadow-[0_0_0_3px_rgba(10,110,209,0.1)]"
                  data-testid="input-cot-disc-desc" />
                <input type="number" value={discVal} onChange={e => setDiscVal(e.target.value)}
                  placeholder="0.00" step="0.01"
                  className="flex-1 px-3 py-2.5 border-[1.5px] border-[#D9D9D9] rounded text-[13px] text-right outline-none focus:border-[#0A6ED1] focus:shadow-[0_0_0_3px_rgba(10,110,209,0.1)]"
                  data-testid="input-cot-disc-val" />
              </div>
            </div>

            <div className="flex justify-end mt-5">
              <div className="min-w-[280px]">
                {disc !== 0 && (
                  <div className="flex justify-between py-2 text-sm text-[#6A6D70] border-b border-dashed border-[#D9D9D9]">
                    <span>{disc < 0 ? 'Descuento / Anticipo:' : 'Recargo / Ajuste:'}</span>
                    <span>{disc < 0 ? '-' : '+'} L. {Math.abs(disc).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between py-3 border-t-2 border-[#223548] mt-2">
                  <span className="text-xl font-extrabold text-[#223548]">TOTAL:</span>
                  <span className="text-xl font-extrabold text-[#0A6ED1]" data-testid="cot-total">L. {total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 p-4 pl-5 bg-[#FFF8E1] border-l-4 border-[#FFB300] rounded-r text-[13px] leading-relaxed text-[#223548]">
              <strong>Nota:</strong> El valor de esta cotización por honorarios se rebaja del precio final de mano de obra si el trabajo se realiza con nosotros. De lo contrario, deberá pagar el valor aquí establecido por concepto de gastos de honorarios y movilizaciones por cotizaciones.
            </div>

            <div className="mt-8 pt-5 border-t border-[#D9D9D9] text-center text-xs text-[#6A6D70]">
              <p><strong>{config.name}</strong> — {config.address}</p>
              <p>Documento generado el {footerDate()}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 px-5 max-sm:grid-cols-1">
          {/* Finalizar — acción principal */}
          <button onClick={handleFinalizar} className="col-span-2 max-sm:col-span-1 w-full py-5 bg-[#107E3E] text-white border-[#107E3E] border-[1.5px] text-base font-bold cursor-pointer rounded-lg transition-all flex items-center justify-center gap-2 hover:bg-[#0D6633] shadow-md" data-testid="button-cot-finalizar">
            ✅ FINALIZAR COTIZACIÓN — Guardar y Nueva
          </button>
          {/* Imprimir */}
          <button onClick={handlePrintDirect} className="col-span-2 max-sm:col-span-1 w-full py-4 bg-[#0A6ED1] text-white border-[#0A6ED1] border-[1.5px] text-sm font-bold cursor-pointer rounded transition-all flex items-center justify-center gap-2 hover:bg-[#0854A1]" data-testid="button-cot-print">🖨️ IMPRIMIR / DESCARGAR PDF</button>
          <button onClick={handlePreview} className="col-span-2 max-sm:col-span-1 w-full py-3 bg-white text-[#0A6ED1] border-[1.5px] border-[#0A6ED1] text-sm font-semibold cursor-pointer rounded transition-all flex items-center justify-center gap-2 hover:bg-blue-50" data-testid="button-cot-preview">👁️ Vista Previa del documento</button>
          <button onClick={handleWhatsApp} className="w-full py-4 bg-white text-[#223548] border-[1.5px] border-[#D9D9D9] text-sm font-bold cursor-pointer rounded transition-all flex items-center justify-center gap-2 hover:border-[#0A6ED1] hover:text-[#0A6ED1] hover:bg-blue-50" data-testid="button-cot-whatsapp">📱 ENVIAR POR WHATSAPP</button>
          <button onClick={handleConvert} className="w-full py-4 bg-[#107E3E] text-white border-[#107E3E] border-[1.5px] text-sm font-bold cursor-pointer rounded transition-all flex items-center justify-center gap-2 hover:bg-[#0D6633]" data-testid="button-cot-convert">🔄 CONVERTIR A FACTURA</button>
          <button onClick={handleClear} className="col-span-2 max-sm:col-span-1 w-full py-3 bg-white text-[#BB0000] border-[1.5px] border-[#BB0000] text-sm font-bold cursor-pointer rounded transition-all flex items-center justify-center gap-2 hover:bg-red-50" data-testid="button-cot-clear">🗑️ LIMPIAR DOCUMENTO</button>
        </div>
      </div>
    </>
  );
}
