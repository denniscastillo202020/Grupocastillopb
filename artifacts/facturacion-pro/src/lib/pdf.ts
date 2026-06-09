import { CompanyConfig, DocumentItem } from './types';

// html2pdf.js loaded via CDN in index.html
declare const html2pdf: (element?: HTMLElement, opts?: object) => {
  set: (opts: object) => ReturnType<typeof html2pdf>;
  from: (el: HTMLElement) => ReturnType<typeof html2pdf>;
  save: () => Promise<void>;
  output: (type: string) => Promise<Blob>;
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
    ? `<img src="${data.cfg.logo}" style="max-width:100%;max-height:100%;object-fit:contain;" crossorigin="anonymous">`
    : `<div style="font-size:24px;line-height:70px;text-align:center;">🏢</div>`;

  let rows = '';
  data.items.forEach((item, i) => {
    const lineTotal = (item.qty * item.price).toFixed(2);
    rows += `
      <tr style="border-bottom:1px solid #e0e0e0;">
        <td style="padding:8px 10px;text-align:center;color:#666;">${i + 1}</td>
        <td style="padding:8px 10px;">${escHtml(item.desc || '—')}</td>
        <td style="padding:8px 10px;text-align:center;">${item.qty}</td>
        <td style="padding:8px 10px;text-align:right;">L. ${item.price.toFixed(2)}</td>
        <td style="padding:8px 10px;text-align:right;font-weight:700;">L. ${lineTotal}</td>
      </tr>`;
  });

  let totalsHtml = '';
  if (isF) {
    totalsHtml += row('Subtotal', `L. ${(data.subtotal ?? 0).toFixed(2)}`);
  }
  if (isF && data.taxOn && data.isv !== undefined) {
    totalsHtml += row('ISV (15%)', `L. ${data.isv.toFixed(2)}`);
  }
  if (disc !== 0) {
    const label = `${discLabel}${data.discDesc ? ' — ' + escHtml(data.discDesc) : ''}`;
    totalsHtml += row(label, `${disc < 0 ? '−' : '+'} L. ${Math.abs(disc).toFixed(2)}`);
  }

  const honorariosHtml = !isF ? `
    <div style="margin:20px 0 0;padding:12px 16px 12px 20px;background:#FFF8E1;border-left:4px solid #FFB300;border-radius:2px;font-size:11.5px;line-height:1.7;color:#555;">
      <strong style="color:#333;">Nota:</strong> El valor de esta cotización por honorarios se rebaja del precio final de mano de obra si el trabajo se realiza con nosotros. De lo contrario, deberá pagar el valor aquí establecido por concepto de gastos de honorarios y movilizaciones por cotizaciones.
    </div>` : '';

  const now = new Date().toLocaleString('es-HN', { day: 'numeric', month: 'long', year: 'numeric' });

  return `
    <div style="font-family:Arial,'Helvetica Neue',sans-serif;font-size:13px;color:#222;line-height:1.5;background:#fff;">

      <!-- Header bar -->
      <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:14px;border-bottom:3px solid #0A6ED1;margin-bottom:20px;">
        <div style="width:64px;height:64px;border-radius:50%;overflow:hidden;border:2px solid #e0e0e0;display:flex;align-items:center;justify-content:center;background:#f5f5f5;flex-shrink:0;">
          ${logoHtml}
        </div>
        <div style="background:#0A6ED1;color:#fff;padding:7px 22px;border-radius:4px;font-size:13px;font-weight:700;letter-spacing:2px;">
          ${isF ? 'FACTURA' : 'COTIZACIÓN'}
        </div>
      </div>

      <!-- Company info -->
      <div style="margin-bottom:18px;">
        <div style="font-size:20px;font-weight:800;color:#0A6ED1;margin-bottom:4px;">${escHtml(data.cfg.name)}</div>
        <div style="color:#666;font-size:12px;">${escHtml(data.cfg.address)}</div>
        <div style="color:#666;font-size:12px;">Tel: ${escHtml(data.cfg.phone)} &nbsp;|&nbsp; Email: ${escHtml(data.cfg.email)}</div>
        <div style="color:#666;font-size:12px;">RTN: ${escHtml(data.cfg.rtn)}</div>
        ${isF ? `<div style="color:#666;font-size:12px;">CAI: ${escHtml(data.cfg.cai)}</div>` : ''}
      </div>

      <!-- Document number -->
      <div style="text-align:right;font-size:18px;font-weight:800;margin-bottom:18px;">${escHtml(data.num)}</div>

      <!-- Client grid -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:20px;">
        ${infoCell('CLIENTE', data.cliente)}
        ${infoCell('TELÉFONO', data.telefono)}
        ${infoCell('RTN CLIENTE', data.clienteRtn || '—')}
        ${infoCell('FECHA CREACIÓN', data.fecha)}
        ${!isF && data.vence ? `<div style="grid-column:1/-1;">${infoCell('VÁLIDO HASTA', data.vence)}</div>` : ''}
      </div>

      <!-- Items table -->
      <table style="width:100%;border-collapse:collapse;font-size:12.5px;margin-bottom:16px;">
        <thead>
          <tr style="background:#f5f5f5;border-bottom:2px solid #ddd;">
            <th style="padding:9px 10px;text-align:center;font-weight:700;font-size:10.5px;color:#777;text-transform:uppercase;width:7%;">#</th>
            <th style="padding:9px 10px;text-align:left;font-weight:700;font-size:10.5px;color:#777;text-transform:uppercase;width:43%;">Descripción</th>
            <th style="padding:9px 10px;text-align:center;font-weight:700;font-size:10.5px;color:#777;text-transform:uppercase;width:12%;">Cant.</th>
            <th style="padding:9px 10px;text-align:right;font-weight:700;font-size:10.5px;color:#777;text-transform:uppercase;width:19%;">P. Unit.</th>
            <th style="padding:9px 10px;text-align:right;font-weight:700;font-size:10.5px;color:#777;text-transform:uppercase;width:19%;">Total</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>

      <!-- Totals -->
      <div style="display:flex;justify-content:flex-end;">
        <div style="min-width:280px;">
          ${totalsHtml}
          <div style="display:flex;justify-content:space-between;padding:10px 0;border-top:2px solid #222;margin-top:6px;">
            <span style="font-size:17px;font-weight:800;">TOTAL</span>
            <span style="font-size:17px;font-weight:800;color:#0A6ED1;">L. ${data.total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      ${honorariosHtml}

      <!-- Footer -->
      <div style="margin-top:32px;padding-top:14px;border-top:1px solid #ddd;text-align:center;font-size:11px;color:#999;">
        <strong>${escHtml(data.cfg.name)}</strong> — ${escHtml(data.cfg.address)}<br>
        Generado el ${now}
      </div>
    </div>`;
}

function row(label: string, value: string): string {
  return `<div style="display:flex;justify-content:space-between;padding:5px 0;font-size:12.5px;color:#555;border-bottom:1px dashed #e0e0e0;">${label}<span>${value}</span></div>`;
}

function infoCell(label: string, value: string): string {
  return `<div style="border:1px solid #e0e0e0;border-radius:4px;padding:9px 12px;">
    <div style="font-size:9.5px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:4px;">${label}</div>
    <div style="font-size:14px;font-weight:700;color:#222;">${escHtml(value || '—')}</div>
  </div>`;
}

function escHtml(text: string): string {
  if (!text) return '';
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ─────────────────────────────────────────────────────────────────────────────
// PDF Export — renders into a fixed, letter-sized, invisible overlay so
// html2canvas can measure real pixel dimensions before capturing.
// ─────────────────────────────────────────────────────────────────────────────
export async function exportToPdf(html: string, filename: string): Promise<void> {
  // Letter: 8.5 × 11 in = 816 × 1056 px at 96 dpi
  const LETTER_PX_W = 816;

  const wrapper = document.createElement('div');
  wrapper.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: ${LETTER_PX_W}px;
    background: #ffffff;
    padding: 48px;
    box-sizing: border-box;
    z-index: 99999;
    opacity: 0;
    pointer-events: none;
    font-family: Arial, 'Helvetica Neue', sans-serif;
    font-size: 13px;
    color: #222;
  `;
  wrapper.innerHTML = html;
  document.body.appendChild(wrapper);

  // Wait one frame so the browser fully lays out the element
  await new Promise<void>(r => requestAnimationFrame(() => requestAnimationFrame(() => r())));

  const contentH = wrapper.scrollHeight;

  const opts = {
    margin: 0,
    filename,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      width: LETTER_PX_W,
      height: contentH,
      scrollX: 0,
      scrollY: 0,
      windowWidth: LETTER_PX_W,
    },
    jsPDF: {
      unit: 'pt',
      format: 'letter',
      orientation: 'portrait',
      compress: true,
    },
    pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
  };

  try {
    await new Promise<void>((resolve, reject) => {
      html2pdf().set(opts).from(wrapper).save()
        .then(() => resolve())
        .catch((e: unknown) => reject(e));
    });
  } finally {
    if (document.body.contains(wrapper)) {
      document.body.removeChild(wrapper);
    }
  }
}
