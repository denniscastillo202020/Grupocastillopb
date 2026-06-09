import { CompanyConfig, Screen } from "@/lib/types";

interface HomeScreenProps {
  config: CompanyConfig;
  onNavigate: (screen: Screen) => void;
  onOpenConfig: () => void;
}

export function HomeScreen({ config, onNavigate, onOpenConfig }: HomeScreenProps) {
  return (
    <div className="block pb-10">
      {/* Header */}
      <div className="relative overflow-hidden px-6 pt-10 pb-16" style={{ background: 'linear-gradient(135deg, #0A6ED1 0%, #0854A1 100%)' }}>
        <div className="absolute -top-[50%] -right-[20%] w-[300px] h-[300px] bg-white/5 rounded-full pointer-events-none" />
        <div
          className="absolute top-5 right-6 w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center overflow-hidden backdrop-blur-[10px] cursor-pointer"
          data-testid="home-logo"
        >
          {config.logo
            ? <img src={config.logo} alt="Logo" className="max-w-[80%] max-h-[80%] object-contain" />
            : <span className="text-2xl">🏢</span>
          }
        </div>
        <h1 className="relative z-10 text-[28px] font-light text-white tracking-tight">
          <strong className="font-bold">Facturación</strong> Pro
        </h1>
        <p className="relative z-10 text-sm text-white/85 mt-1.5">Sistema de gestión documental empresarial</p>
      </div>

      {/* Actions bar */}
      <div className="flex flex-wrap gap-2 px-5 py-4 bg-white border-b border-[#D9D9D9] sticky top-0 z-50 shadow-sm">
        <button
          onClick={onOpenConfig}
          className="flex items-center gap-2 px-4 py-2.5 bg-white border-[1.5px] border-[#D9D9D9] text-[13px] font-semibold text-[#223548] rounded cursor-pointer transition-all hover:border-[#0A6ED1] hover:text-[#0A6ED1] hover:bg-blue-50 active:scale-98"
          data-testid="button-open-config"
        >
          <span>⚙️</span> Configuración
        </button>
        <button
          onClick={() => onNavigate('gestiones')}
          className="flex items-center gap-2 px-4 py-2.5 bg-white border-[1.5px] border-[#D9D9D9] text-[13px] font-semibold text-[#223548] rounded cursor-pointer transition-all hover:border-[#0A6ED1] hover:text-[#0A6ED1] hover:bg-blue-50 active:scale-98"
          data-testid="button-open-gestiones"
        >
          <span>📁</span> Gestiones
        </button>
        <button
          onClick={() => onNavigate('comprobantes')}
          className="flex items-center gap-2 px-4 py-2.5 bg-white border-[1.5px] border-[#D9D9D9] text-[13px] font-semibold text-[#223548] rounded cursor-pointer transition-all hover:border-[#0A6ED1] hover:text-[#0A6ED1] hover:bg-blue-50 active:scale-98"
          data-testid="button-open-comprobantes"
        >
          <span>📎</span> Comprobantes
        </button>
      </div>

      {/* Content */}
      <div className="px-5 py-6 max-w-[900px] mx-auto">
        <h2 className="text-[12px] font-bold uppercase tracking-[1.5px] text-[#6A6D70] mb-5">Operaciones</h2>

        <div
          onClick={() => onNavigate('cotizacion')}
          className="relative bg-white border border-[#D9D9D9] rounded-lg px-6 py-7 mb-4 cursor-pointer flex items-center gap-5 transition-all shadow-sm hover:shadow-md hover:-translate-y-px group overflow-hidden active:translate-y-0 active:bg-gray-50"
          data-testid="card-nueva-cotizacion"
        >
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#0A6ED1] opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="w-14 h-14 bg-[#E8F0FE] rounded-lg flex items-center justify-center flex-shrink-0 text-3xl">📋</div>
          <div>
            <h3 className="text-[17px] font-bold mb-1 text-[#223548]">Nueva Cotización</h3>
            <p className="text-[13px] text-[#6A6D70] leading-snug">Generar presupuesto con vigencia</p>
          </div>
          <div className="ml-auto text-[#6A6D70] text-xl opacity-0 group-hover:opacity-100 transition-opacity">→</div>
        </div>

        <div
          onClick={() => onNavigate('factura')}
          className="relative bg-white border border-[#D9D9D9] rounded-lg px-6 py-7 mb-4 cursor-pointer flex items-center gap-5 transition-all shadow-sm hover:shadow-md hover:-translate-y-px group overflow-hidden active:translate-y-0 active:bg-gray-50"
          data-testid="card-nueva-factura"
        >
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#0A6ED1] opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="w-14 h-14 bg-[#FFF3E0] rounded-lg flex items-center justify-center flex-shrink-0 text-3xl">📄</div>
          <div>
            <h3 className="text-[17px] font-bold mb-1 text-[#223548]">Nueva Factura</h3>
            <p className="text-[13px] text-[#6A6D70] leading-snug">Crear documento fiscal con ISV opcional</p>
          </div>
          <div className="ml-auto text-[#6A6D70] text-xl opacity-0 group-hover:opacity-100 transition-opacity">→</div>
        </div>

        <div
          onClick={() => onNavigate('comprobantes')}
          className="relative bg-white border border-[#D9D9D9] rounded-lg px-6 py-7 mb-4 cursor-pointer flex items-center gap-5 transition-all shadow-sm hover:shadow-md hover:-translate-y-px group overflow-hidden active:translate-y-0 active:bg-gray-50"
          data-testid="card-comprobantes"
        >
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#107E3E] opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="w-14 h-14 bg-[#E8F5E9] rounded-lg flex items-center justify-center flex-shrink-0 text-3xl">📎</div>
          <div>
            <h3 className="text-[17px] font-bold mb-1 text-[#223548]">Comprobantes de Pago</h3>
            <p className="text-[13px] text-[#6A6D70] leading-snug">Historial de pagos y archivos por cliente</p>
          </div>
          <div className="ml-auto text-[#6A6D70] text-xl opacity-0 group-hover:opacity-100 transition-opacity">→</div>
        </div>
      </div>
    </div>
  );
}
