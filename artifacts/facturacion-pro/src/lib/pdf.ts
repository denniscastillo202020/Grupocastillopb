import { CompanyConfig, DocumentItem } from './types';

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
  pagado?: boolean;
}

export function buildPdfHtml(data: PdfDocData): string {
  const isF = data.type === 'factura';
  const disc = parseFloat(data.discVal) || 0;
  const discLabel = disc < 0 ? 'Descuento / Anticipo' : 'Recargo / Ajuste';

  const logoHtml = data.cfg.logo
    ? `<img src="${data.cfg.logo}" style="max-width:100%;max-height:100%;object-fit:contain;">`
    : `<div style="font-size:26px;line-height:64px;text-align:center;">🏢</div>`;

  let rows = '';
  data.items.forEach((item, i) => {
    const lineTotal = (item.qty * item.price).toFixed(2);
    rows += `
      <tr>
        <td style="padding:7px 10px;text-align:center;color:#666;border-bottom:1px solid #eee;">${i + 1}</td>
        <td style="padding:7px 10px;border-bottom:1px solid #eee;">${escHtml(item.desc || '—')}</td>
        <td style="padding:7px 10px;text-align:center;border-bottom:1px solid #eee;">${item.qty}</td>
        <td style="padding:7px 10px;text-align:right;border-bottom:1px solid #eee;">L. ${item.price.toFixed(2)}</td>
        <td style="padding:7px 10px;text-align:right;font-weight:700;border-bottom:1px solid #eee;">L. ${lineTotal}</td>
      </tr>`;
  });

  let totalsHtml = '';
  if (isF) {
    totalsHtml += rowHtml('Subtotal', `L. ${(data.subtotal ?? 0).toFixed(2)}`);
  }
  if (isF && data.taxOn && data.isv !== undefined) {
    totalsHtml += rowHtml('ISV (15%)', `L. ${data.isv.toFixed(2)}`);
  }
  if (disc !== 0) {
    const label = `${discLabel}${data.discDesc ? ' — ' + escHtml(data.discDesc) : ''}`;
    totalsHtml += rowHtml(label, `${disc < 0 ? '−' : '+'} L. ${Math.abs(disc).toFixed(2)}`);
  }

  const honorariosHtml = !isF ? `
    <div style="margin:20px 0 0;padding:12px 16px 12px 20px;background:#FFF8E1;border-left:4px solid #FFB300;font-size:11.5px;line-height:1.7;color:#555;">
      <strong style="color:#333;">Nota:</strong> El valor de esta cotización por honorarios se rebaja del precio final de mano de obra si el trabajo se realiza con nosotros. De lo contrario, deberá pagar el valor aquí establecido por concepto de gastos de honorarios y movilizaciones por cotizaciones.
    </div>` : '';

  const now = new Date().toLocaleString('es-HN', { day: 'numeric', month: 'long', year: 'numeric' });

  // ─── Marca de agua (solo el logo, muy tenue, centrado en la página) ──────
  const watermarkHtml = data.cfg.logo ? `
    <div style="position:absolute;top:50%;left:50%;
      transform:translate(-50%,-50%) rotate(-25deg);
      width:340px;height:340px;
      display:flex;align-items:center;justify-content:center;
      opacity:0.05;pointer-events:none;z-index:0;">
      <img src="${data.cfg.logo}" style="width:100%;height:100%;object-fit:contain;">
    </div>` : '';

  // ─── Sello: solo el logo borroso, sin bordes ni colores extra ───────────
  // Se coloca en la celda izquierda vacía de la tabla de totales (no tapa texto)
  const sealHtml = data.cfg.logo ? `
    <div style="display:flex;align-items:center;justify-content:center;height:100%;padding:10px 0;">
      <img src="${data.cfg.logo}"
        style="width:88px;height:88px;object-fit:contain;
          transform:rotate(-6deg);
          filter:blur(0.8px) opacity(0.48);">
    </div>` : '';

  // ─── Sello PAGADO ─────────────────────────────────────────────────────────
  // También en la celda izquierda, superpuesto al logo sello
  const pagadoHtml = data.pagado ? `
    <div style="position:absolute;top:50%;left:50%;
      transform:translate(-50%,-50%) rotate(-20deg);
      border:5px solid rgba(170,0,0,0.60);
      border-radius:8px;
      padding:5px 14px;
      color:rgba(170,0,0,0.65);
      font-size:34px;font-weight:900;
      letter-spacing:5px;font-family:'Arial Black',Arial,sans-serif;
      filter:blur(0.5px);
      pointer-events:none;
      line-height:1;white-space:nowrap;">PAGADO</div>` : '';

  return `
    <div style="position:relative;min-height:900px;">
      ${watermarkHtml}

      <!-- Header -->
      <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:14px;border-bottom:3px solid #0A6ED1;margin-bottom:20px;position:relative;z-index:1;">
        <div style="width:64px;height:64px;border-radius:50%;overflow:hidden;border:2px solid #e0e0e0;display:flex;align-items:center;justify-content:center;background:#f5f5f5;flex-shrink:0;">${logoHtml}</div>
        <div style="background:#0A6ED1;color:#fff;padding:7px 22px;border-radius:4px;font-size:13px;font-weight:700;letter-spacing:2px;">${isF ? 'FACTURA' : 'COTIZACIÓN'}</div>
      </div>

      <!-- Company -->
      <div style="margin-bottom:18px;position:relative;z-index:1;">
        <div style="font-size:20px;font-weight:800;color:#0A6ED1;margin-bottom:4px;">${escHtml(data.cfg.name)}</div>
        <div style="color:#666;font-size:12px;">${escHtml(data.cfg.address)}</div>
        <div style="color:#666;font-size:12px;">Tel: ${escHtml(data.cfg.phone)} &nbsp;|&nbsp; Email: ${escHtml(data.cfg.email)}</div>
        <div style="color:#666;font-size:12px;">RTN: ${escHtml(data.cfg.rtn)}</div>
        ${isF ? `<div style="color:#666;font-size:12px;">CAI: ${escHtml(data.cfg.cai)}</div>` : ''}
      </div>

      <!-- Number -->
      <div style="text-align:right;font-size:18px;font-weight:800;margin-bottom:18px;position:relative;z-index:1;">${escHtml(data.num)}</div>

      <!-- Client grid -->
      <table style="width:100%;border-collapse:collapse;margin-bottom:20px;position:relative;z-index:1;">
        <tr>
          <td style="width:50%;padding-right:5px;">${cellHtml('CLIENTE', data.cliente)}</td>
          <td style="width:50%;padding-left:5px;">${cellHtml('TELÉFONO', data.telefono)}</td>
        </tr>
        <tr>
          <td style="padding-right:5px;padding-top:8px;">${cellHtml('RTN CLIENTE', data.clienteRtn || '—')}</td>
          <td style="padding-left:5px;padding-top:8px;">${cellHtml('FECHA CREACIÓN', data.fecha)}</td>
        </tr>
        ${!isF && data.vence ? `<tr><td colspan="2" style="padding-top:8px;">${cellHtml('VÁLIDO HASTA', data.vence)}</td></tr>` : ''}
      </table>

      <!-- Items -->
      <table style="width:100%;border-collapse:collapse;font-size:12.5px;margin-bottom:16px;position:relative;z-index:1;">
        <thead>
          <tr style="background:#f5f5f5;border-bottom:2px solid #ddd;">
            <th style="padding:8px 10px;text-align:center;font-size:10px;color:#777;text-transform:uppercase;width:7%;">#</th>
            <th style="padding:8px 10px;text-align:left;font-size:10px;color:#777;text-transform:uppercase;width:44%;">Descripción</th>
            <th style="padding:8px 10px;text-align:center;font-size:10px;color:#777;text-transform:uppercase;width:11%;">Cant.</th>
            <th style="padding:8px 10px;text-align:right;font-size:10px;color:#777;text-transform:uppercase;width:19%;">P. Unit.</th>
            <th style="padding:8px 10px;text-align:right;font-size:10px;color:#777;text-transform:uppercase;width:19%;">Total</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>

      <!-- Totals + Sello lado a lado: izquierda = sello, derecha = números -->
      <table style="width:100%;border-collapse:collapse;margin-bottom:10px;position:relative;z-index:1;">
        <tr>
          <td style="width:52%;vertical-align:middle;text-align:center;position:relative;">
            ${sealHtml}
            ${pagadoHtml}
          </td>
          <td style="width:48%;padding-left:10px;vertical-align:top;">
            ${totalsHtml}
            <div style="display:flex;justify-content:space-between;padding:9px 0;border-top:2px solid #222;margin-top:6px;">
              <span style="font-size:16px;font-weight:800;">TOTAL</span>
              <span style="font-size:16px;font-weight:800;color:#0A6ED1;">L. ${data.total.toFixed(2)}</span>
            </div>
          </td>
        </tr>
      </table>

      ${honorariosHtml}

      <!-- Footer -->
      <div style="margin-top:32px;padding-top:12px;border-top:1px solid #ddd;text-align:center;font-size:11px;color:#999;position:relative;z-index:1;">
        <strong>${escHtml(data.cfg.name)}</strong> — ${escHtml(data.cfg.address)}<br>
        Generado el ${now}
      </div>
    </div>`;
}

function rowHtml(label: string, value: string): string {
  return `<div style="display:flex;justify-content:space-between;padding:5px 0;font-size:12px;color:#555;border-bottom:1px dashed #e0e0e0;"><span>${label}</span><span>${value}</span></div>`;
}

function cellHtml(label: string, value: string): string {
  return `<div style="border:1px solid #e0e0e0;border-radius:4px;padding:8px 12px;">
    <div style="font-size:9px;font-weight:700;color:#888;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:3px;">${label}</div>
    <div style="font-size:13px;font-weight:700;color:#222;">${escHtml(value || '—')}</div>
  </div>`;
}

function escHtml(text: string): string {
  if (!text) return '';
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function printDocument(html: string, docTitle: string): void {
  const win = window.open('', '_blank', 'width=900,height=750');
  if (!win) {
    alert('Permite las ventanas emergentes en tu navegador para poder imprimir.');
    return;
  }

  win.document.write(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>${escHtml(docTitle)}</title>
  <style>
    @page { size: letter; margin: 0.5in; }
    * { box-sizing: border-box; }
    body {
      font-family: Arial, 'Helvetica Neue', Helvetica, sans-serif;
      font-size: 13px;
      color: #222;
      background: #fff;
      margin: 0;
      padding: 0;
    }
    @media screen {
      body { padding: 32px; max-width: 816px; margin: 0 auto; }
    }
    @media print {
      body { padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  ${html}
  <script>
    window.addEventListener('load', function() {
      setTimeout(function() { window.print(); }, 250);
    });
  </script>
</body>
</html>`);

  win.document.close();
}
