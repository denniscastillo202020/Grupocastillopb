import { CompanyConfig, DocumentItem } from './types';

declare const html2pdf: {
  (): {
    set: (opts: object) => { from: (el: HTMLElement) => { save: () => Promise<void> } };
  };
};

export interface PdfDocData {
  type: 'factura' | 'cotizacion';
  num: string;
  fecha: string;
  cliente: string;
  telefono: string;
  clienteRtn: string;
  vence?: string;
  items: DocumentItem[];
  taxOn?: boolean;
  subtotal?: number;
  isv?: number;
  discDesc: string;
  discVal: string;
  total: number;
  cfg: CompanyConfig;
}

export function buildPdfHtml(data: PdfDocData): string {
  const isF = data.type === 'factura';
  const disc = parseFloat(data.discVal) || 0;
  const discLabel = disc < 0 ? 'Descuento / Anticipo' : 'Recargo / Ajuste';

  const logoHtml = data.cfg.logo
    ? `<img src="${data.cfg.logo}" style="max-width:100%;max-height:100%;object-fit:contain;">`
    : '<div style="font-size:24px;">🏢</div>';

  let rows = '';
  data.items.forEach((item, i) => {
    const total = (item.qty * item.price).toFixed(2);
    rows += `<tr>
      <td style="padding:8px;text-align:center;border-bottom:1px solid #ddd;">${i + 1}</td>
      <td style="padding:8px;border-bottom:1px solid #ddd;">${escHtml(item.desc || '---')}</td>
      <td style="padding:8px;text-align:center;border-bottom:1px solid #ddd;">${item.qty}</td>
      <td style="padding:8px;text-align:right;border-bottom:1px solid #ddd;">${item.price.toFixed(2)}</td>
      <td style="padding:8px;text-align:right;font-weight:700;border-bottom:1px solid #ddd;">${total}</td>
    </tr>`;
  });

  let totalsHtml = '';
  if (isF && data.subtotal !== undefined) {
    totalsHtml += `<div style="display:flex;justify-content:space-between;padding:6px 0;font-size:13px;border-bottom:1px dashed #ddd;"><span>Subtotal</span><span>L. ${data.subtotal!.toFixed(2)}</span></div>`;
  }
  if (isF && data.taxOn && data.isv !== undefined) {
    totalsHtml += `<div style="display:flex;justify-content:space-between;padding:6px 0;font-size:13px;border-bottom:1px dashed #ddd;"><span>ISV (15%)</span><span>L. ${data.isv!.toFixed(2)}</span></div>`;
  }
  if (disc !== 0) {
    totalsHtml += `<div style="display:flex;justify-content:space-between;padding:6px 0;font-size:13px;border-bottom:1px dashed #ddd;"><span>${escHtml(discLabel)}${data.discDesc ? ' - ' + escHtml(data.discDesc) : ''}</span><span>${disc < 0 ? '-' : '+'} L. ${Math.abs(disc).toFixed(2)}</span></div>`;
  }
  totalsHtml += `<div style="display:flex;justify-content:space-between;padding:10px 0;font-size:18px;font-weight:800;color:#0A6ED1;border-top:2px solid #000;margin-top:8px;"><span>TOTAL</span><span>L. ${data.total.toFixed(2)}</span></div>`;

  const honorariosHtml = !isF ? `<div style="margin:15px 0;padding:12px 16px;background:#FFF8E1;border-left:4px solid #FFB300;font-size:11px;line-height:1.6;color:#333;">
    <strong>Nota:</strong> El valor de esta cotización por honorarios se rebaja del precio final de mano de obra si el trabajo se realiza con nosotros. De lo contrario, deberá pagar el valor aquí establecido por concepto de gastos de honorarios y movilizaciones por cotizaciones.
  </div>` : '';

  const now = new Date().toLocaleString('es-HN');

  return `<div style="font-family:'Segoe UI',Arial,sans-serif;color:#000;font-size:13px;">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px;padding-bottom:15px;border-bottom:3px solid #0A6ED1;">
      <div style="width:70px;height:70px;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#fff;border:2px solid #ddd;">${logoHtml}</div>
      <div style="background:#0A6ED1;color:#fff;padding:8px 20px;border-radius:4px;font-size:14px;font-weight:700;letter-spacing:1px;">${isF ? 'FACTURA' : 'COTIZACION'}</div>
    </div>
    <div style="margin-bottom:15px;">
      <h2 style="font-size:22px;font-weight:800;color:#0A6ED1;margin:0 0 4px;">${escHtml(data.cfg.name)}</h2>
      <p style="font-size:12px;color:#666;margin:2px 0;">${escHtml(data.cfg.address)}</p>
      <p style="font-size:12px;color:#666;margin:2px 0;">Tel: ${escHtml(data.cfg.phone)} | Email: ${escHtml(data.cfg.email)}</p>
      <p style="font-size:12px;color:#666;margin:2px 0;">RTN: ${escHtml(data.cfg.rtn)}</p>
      ${isF ? `<p style="font-size:12px;color:#666;margin:2px 0;">CAI: ${escHtml(data.cfg.cai)}</p>` : ''}
    </div>
    <div style="text-align:right;font-size:18px;font-weight:800;color:#000;margin-bottom:15px;">${escHtml(data.num)}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:20px;">
      <div style="border:1px solid #ddd;border-radius:4px;padding:10px 12px;"><label style="display:block;font-size:9px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:4px;">CLIENTE</label><span style="font-size:14px;font-weight:700;">${escHtml(data.cliente)}</span></div>
      <div style="border:1px solid #ddd;border-radius:4px;padding:10px 12px;"><label style="display:block;font-size:9px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:4px;">TELÉFONO</label><span style="font-size:14px;font-weight:700;">${escHtml(data.telefono)}</span></div>
      <div style="border:1px solid #ddd;border-radius:4px;padding:10px 12px;"><label style="display:block;font-size:9px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:4px;">RTN CLIENTE</label><span style="font-size:14px;font-weight:700;">${escHtml(data.clienteRtn || '---')}</span></div>
      <div style="border:1px solid #ddd;border-radius:4px;padding:10px 12px;"><label style="display:block;font-size:9px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:4px;">FECHA CREACIÓN</label><span style="font-size:14px;font-weight:700;">${escHtml(data.fecha)}</span></div>
      ${!isF && data.vence ? `<div style="grid-column:span 2;border:1px solid #ddd;border-radius:4px;padding:10px 12px;"><label style="display:block;font-size:9px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:4px;">VÁLIDO HASTA</label><span style="font-size:14px;font-weight:700;">${escHtml(data.vence)}</span></div>` : ''}
    </div>
    <table style="width:100%;border-collapse:collapse;margin-bottom:15px;font-size:12px;">
      <thead>
        <tr>
          <th style="background:#f5f5f5;padding:10px 8px;text-align:center;font-weight:700;font-size:10px;text-transform:uppercase;color:#666;border-bottom:2px solid #ddd;width:8%;">#</th>
          <th style="background:#f5f5f5;padding:10px 8px;text-align:left;font-weight:700;font-size:10px;text-transform:uppercase;color:#666;border-bottom:2px solid #ddd;width:42%;">Descripción</th>
          <th style="background:#f5f5f5;padding:10px 8px;text-align:center;font-weight:700;font-size:10px;text-transform:uppercase;color:#666;border-bottom:2px solid #ddd;width:12%;">Cant.</th>
          <th style="background:#f5f5f5;padding:10px 8px;text-align:right;font-weight:700;font-size:10px;text-transform:uppercase;color:#666;border-bottom:2px solid #ddd;width:19%;">Precio Unit.</th>
          <th style="background:#f5f5f5;padding:10px 8px;text-align:right;font-weight:700;font-size:10px;text-transform:uppercase;color:#666;border-bottom:2px solid #ddd;width:19%;">Total</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <div style="width:280px;margin-left:auto;margin-top:10px;">${totalsHtml}</div>
    ${honorariosHtml}
    <div style="margin-top:30px;padding-top:15px;border-top:1px solid #ddd;text-align:center;font-size:11px;color:#888;">
      <p><strong>${escHtml(data.cfg.name)}</strong> - ${escHtml(data.cfg.address)}</p>
      <p>Documento generado el ${now}</p>
    </div>
  </div>`;
}

function escHtml(text: string): string {
  if (!text) return '';
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export async function exportToPdf(html: string, filename: string): Promise<void> {
  const container = document.createElement('div');
  container.innerHTML = html;
  container.style.position = 'absolute';
  container.style.left = '-9999px';
  container.style.top = '0';
  document.body.appendChild(container);

  const opts = {
    margin: [0.4, 0.4, 0.4, 0.4],
    filename,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, logging: false },
    jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' },
  };

  try {
    await html2pdf().set(opts).from(container).save();
  } finally {
    document.body.removeChild(container);
  }
}
