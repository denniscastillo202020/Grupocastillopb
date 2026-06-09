import { useState, useRef } from "react";
import { CompanyConfig } from "@/lib/types";
import { checkPassword, saveConfig } from "@/lib/storage";

interface ConfigModalProps {
  config: CompanyConfig;
  onClose: () => void;
  onSave: (cfg: CompanyConfig) => void;
  onToast: (msg: string, type: 'success' | 'error') => void;
}

export function ConfigModal({ config, onClose, onSave, onToast }: ConfigModalProps) {
  const [step, setStep] = useState<'login' | 'config'>('login');
  const [pwd, setPwd] = useState('');
  const [form, setForm] = useState<CompanyConfig>({ ...config });
  const [logoPreview, setLogoPreview] = useState<string | null>(config.logo);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleLogin = () => {
    if (checkPassword(pwd)) {
      setForm({ ...config });
      setLogoPreview(config.logo);
      setStep('config');
    } else {
      onToast('Contraseña incorrecta', 'error');
      setPwd('');
    }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const result = ev.target?.result as string;
      setLogoPreview(result);
      setForm(f => ({ ...f, logo: result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    const cfg = { ...form, logo: logoPreview };
    saveConfig(cfg);
    onSave(cfg);
    onToast('Configuración guardada', 'success');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-[#223548]/80 z-[2000] flex justify-center items-end"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      data-testid="modal-config"
    >
      <div className="bg-white w-full max-w-[500px] max-h-[90vh] overflow-y-auto rounded-t-xl shadow-2xl animate-[slideUp_0.25s_cubic-bezier(0.16,1,0.3,1)]">
        <h2 className="text-lg font-extrabold px-6 py-5 border-b border-[#D9D9D9] text-[#223548] flex items-center gap-2">
          ⚙️ Configuración
        </h2>

        {step === 'login' ? (
          <div className="p-6">
            <div className="mb-5 text-center">
              <label className="block text-xs font-bold mb-2 uppercase tracking-wider text-[#6A6D70]">Contraseña de Administrador</label>
              <input
                type="password"
                value={pwd}
                onChange={e => setPwd(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
                placeholder="••••••"
                className="w-full px-4 py-3.5 border-[1.5px] border-[#D9D9D9] rounded text-2xl tracking-[10px] text-center bg-white focus:outline-none focus:border-[#0A6ED1] focus:shadow-[0_0_0_3px_rgba(10,110,209,0.1)]"
                data-testid="input-admin-password"
                autoFocus
              />
            </div>
            <div className="flex flex-col gap-2.5">
              <button onClick={handleLogin} className="w-full py-4 bg-[#0A6ED1] text-white border-none text-[15px] font-bold cursor-pointer rounded transition-colors hover:bg-[#0854A1]" data-testid="button-admin-login">INGRESAR</button>
              <button onClick={onClose} className="w-full py-4 bg-white text-[#223548] border-[1.5px] border-[#D9D9D9] text-[15px] font-bold cursor-pointer rounded transition-colors hover:border-[#0A6ED1] hover:text-[#0A6ED1] hover:bg-blue-50">CANCELAR</button>
            </div>
          </div>
        ) : (
          <>
            <div className="p-6 space-y-4">
              {[
                { label: 'Nombre de la Empresa', key: 'name', type: 'text' },
                { label: 'Dirección', key: 'address', type: 'text' },
                { label: 'Teléfono', key: 'phone', type: 'text' },
                { label: 'Correo Electrónico', key: 'email', type: 'email' },
                { label: 'RTN', key: 'rtn', type: 'text' },
                { label: 'CAI', key: 'cai', type: 'text' },
              ].map(field => (
                <div key={field.key}>
                  <label className="block text-xs font-bold mb-2 uppercase tracking-wider text-[#6A6D70]">{field.label}</label>
                  <input
                    type={field.type}
                    value={form[field.key as keyof CompanyConfig] as string || ''}
                    onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                    className="w-full px-4 py-3.5 border-[1.5px] border-[#D9D9D9] text-[15px] bg-white rounded transition-all focus:outline-none focus:border-[#0A6ED1] focus:shadow-[0_0_0_3px_rgba(10,110,209,0.1)] text-[#223548]"
                    data-testid={`input-config-${field.key}`}
                  />
                </div>
              ))}
              <div>
                <label className="block text-xs font-bold mb-2 uppercase tracking-wider text-[#6A6D70]">Logo (subir imagen)</label>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="w-full text-sm text-[#6A6D70] file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:font-semibold file:bg-blue-50 file:text-[#0A6ED1] hover:file:bg-[#0A6ED1] hover:file:text-white"
                  data-testid="input-config-logo"
                />
                {logoPreview && (
                  <div className="mt-3 text-center">
                    <img src={logoPreview} alt="Logo preview" className="max-w-[100px] max-h-[100px] border border-[#D9D9D9] rounded inline-block" />
                  </div>
                )}
              </div>
            </div>
            <div className="px-6 pb-6 flex flex-col gap-2.5">
              <button onClick={handleSave} className="w-full py-4 bg-[#0A6ED1] text-white border-none text-[15px] font-bold cursor-pointer rounded transition-colors hover:bg-[#0854A1]" data-testid="button-config-save">GUARDAR CAMBIOS</button>
              <button onClick={onClose} className="w-full py-4 bg-white text-[#223548] border-[1.5px] border-[#D9D9D9] text-[15px] font-bold cursor-pointer rounded transition-colors hover:border-[#0A6ED1] hover:text-[#0A6ED1] hover:bg-blue-50">CERRAR</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
