import { useState, useCallback } from "react";
import { HomeScreen } from "@/pages/HomeScreen";
import { CotizacionEditor } from "@/pages/CotizacionEditor";
import { FacturaEditor } from "@/pages/FacturaEditor";
import { Gestiones } from "@/pages/Gestiones";
import { Comprobantes } from "@/pages/Comprobantes";
import { ConfigModal } from "@/components/ConfigModal";
import { Toast, ToastMessage } from "@/components/Toast";
import { loadConfig, saveCurrentScreen, loadCurrentScreen } from "@/lib/storage";
import { CompanyConfig, SavedDocument, Screen } from "@/lib/types";

export default function App() {
  const [screen, setScreen] = useState<Screen>(() => {
    const s = loadCurrentScreen() as Screen;
    // Restore only valid screens on load
    return ['home','cotizacion','factura','gestiones','comprobantes'].includes(s) ? s : 'home';
  });
  const [config, setConfig] = useState<CompanyConfig>(loadConfig);
  const [showConfig, setShowConfig] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [facturaInitial, setFacturaInitial] = useState<Partial<SavedDocument> | null>(null);
  const [cotizacionInitial, setCotizacionInitial] = useState<Partial<SavedDocument> | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'default' = 'default') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const handleNavigate = (s: Screen) => {
    if (s !== 'cotizacion') setCotizacionInitial(null);
    if (s !== 'factura') setFacturaInitial(null);
    setScreen(s);
    saveCurrentScreen(s);
    window.scrollTo(0, 0);
  };

  const handleConvertToFactura = (data: Partial<SavedDocument>) => {
    setFacturaInitial(data);
    setScreen('factura');
    saveCurrentScreen('factura');
    window.scrollTo(0, 0);
    showToast('Cotización convertida a Factura. Agrega el número y RTN del cliente.', 'success');
  };

  const handleLoadDocument = (doc: SavedDocument) => {
    if (doc.type === 'factura') {
      setFacturaInitial(doc);
      setScreen('factura');
      saveCurrentScreen('factura');
    } else {
      setCotizacionInitial(doc);
      setScreen('cotizacion');
      saveCurrentScreen('cotizacion');
    }
    window.scrollTo(0, 0);
    showToast('Documento cargado', 'success');
  };

  const handleConfigSave = (cfg: CompanyConfig) => {
    setConfig(cfg);
  };

  return (
    <div className="min-h-screen bg-[#F5F6F7]">
      {screen === 'home' && (
        <HomeScreen
          config={config}
          onNavigate={handleNavigate}
          onOpenConfig={() => setShowConfig(true)}
        />
      )}
      {screen === 'cotizacion' && (
        <CotizacionEditor
          config={config}
          onGoHome={() => handleNavigate('home')}
          onConvertToFactura={handleConvertToFactura}
          onToast={showToast}
          initialData={cotizacionInitial}
        />
      )}
      {screen === 'factura' && (
        <FacturaEditor
          config={config}
          onGoHome={() => handleNavigate('home')}
          onToast={showToast}
          initialData={facturaInitial}
        />
      )}
      {screen === 'gestiones' && (
        <Gestiones
          onGoHome={() => handleNavigate('home')}
          onLoadDocument={handleLoadDocument}
          onToast={showToast}
        />
      )}
      {screen === 'comprobantes' && (
        <Comprobantes
          onGoHome={() => handleNavigate('home')}
          onToast={showToast}
        />
      )}

      {showConfig && (
        <ConfigModal
          config={config}
          onClose={() => setShowConfig(false)}
          onSave={handleConfigSave}
          onToast={showToast}
        />
      )}

      {toasts.map(t => (
        <Toast
          key={t.id}
          message={t.message}
          type={t.type}
          onDone={() => removeToast(t.id)}
        />
      ))}
    </div>
  );
}
