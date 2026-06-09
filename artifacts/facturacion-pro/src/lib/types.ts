export interface CompanyConfig {
  name: string;
  address: string;
  phone: string;
  email: string;
  rtn: string;
  cai: string;
  logo: string | null;
}

export interface DocumentItem {
  id: string;
  desc: string;
  qty: number;
  price: number;
}

export interface SavedDocument {
  id: number;
  type: 'factura' | 'cotizacion';
  num: string;
  fecha: string;
  cliente: string;
  telefono: string;
  clienteRtn?: string;
  vence?: string;
  tax?: boolean;
  subtotal?: string;
  isv?: string;
  discDesc: string;
  discVal: string;
  items: DocumentItem[];
  total: string;
  savedAt: string;
}

export interface Comprobante {
  id: number;
  clienteNombre: string;
  fecha: string;
  monto: string;
  concepto: string;
  archivoNombre?: string;
  archivoDataUrl?: string;
  archivoTipo?: string;
  savedAt: string;
}

export type Screen = 'home' | 'cotizacion' | 'factura' | 'gestiones' | 'comprobantes';

export const DEFAULT_CONFIG: CompanyConfig = {
  name: 'NOMBRE DE LA EMPRESA',
  address: 'Dirección de la empresa',
  phone: '+504 0000-0000',
  email: 'empresa@correo.com',
  rtn: '00000000000000',
  cai: '000000-000000-000000-000000-000000-00',
  logo: null,
};
