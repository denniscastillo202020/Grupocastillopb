import { DocumentItem } from "@/lib/types";

interface ItemsTableProps {
  items: DocumentItem[];
  onItemChange: (id: string, field: keyof DocumentItem, value: string | number) => void;
  onDeleteRow: (id: string) => void;
  onAddRow: () => void;
  onEnterLastCell: () => void;
}

export function ItemsTable({ items, onItemChange, onDeleteRow, onAddRow, onEnterLastCell }: ItemsTableProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, itemId: string, field: keyof DocumentItem) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const fields: (keyof DocumentItem)[] = ['desc', 'qty', 'price'];
    const idx = fields.indexOf(field);
    if (idx < fields.length - 1) {
      const nextField = fields[idx + 1];
      const next = document.getElementById(`item-${itemId}-${nextField}`);
      if (next) { (next as HTMLInputElement).focus(); (next as HTMLInputElement).select(); }
    } else {
      onEnterLastCell();
    }
  };

  return (
    <div className="mb-5">
      <button
        onClick={onAddRow}
        className="w-full py-3.5 border-2 border-dashed border-[#0A6ED1] bg-blue-50 text-[#0A6ED1] font-bold text-sm cursor-pointer mb-4 rounded flex items-center justify-center gap-2 transition-all hover:bg-[#0A6ED1] hover:text-white hover:border-solid active:scale-99"
        data-testid="button-add-item"
      >
        + AGREGAR ITEM
      </button>
      <div className="border border-[#D9D9D9] rounded overflow-hidden">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <th className="bg-[#F5F6F7] px-3 py-3 text-left font-bold text-[10px] uppercase tracking-wider text-[#6A6D70] border-b-2 border-[#D9D9D9] w-[8%] text-center">#</th>
              <th className="bg-[#F5F6F7] px-3 py-3 text-left font-bold text-[10px] uppercase tracking-wider text-[#6A6D70] border-b-2 border-[#D9D9D9] w-[42%]">Descripción</th>
              <th className="bg-[#F5F6F7] px-3 py-3 text-left font-bold text-[10px] uppercase tracking-wider text-[#6A6D70] border-b-2 border-[#D9D9D9] w-[12%] text-center">Cant.</th>
              <th className="bg-[#F5F6F7] px-3 py-3 text-left font-bold text-[10px] uppercase tracking-wider text-[#6A6D70] border-b-2 border-[#D9D9D9] w-[19%] text-right">Precio Unit.</th>
              <th className="bg-[#F5F6F7] px-3 py-3 text-left font-bold text-[10px] uppercase tracking-wider text-[#6A6D70] border-b-2 border-[#D9D9D9] w-[19%] text-right">Total</th>
              <th className="bg-[#F5F6F7] px-3 py-3 border-b-2 border-[#D9D9D9] w-[32px]"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => {
              const total = (item.qty * item.price).toFixed(2);
              return (
                <tr key={item.id} className="border-b border-[#D9D9D9] last:border-b-0">
                  <td className="text-center py-2 px-3 text-[#6A6D70] font-semibold">{idx + 1}</td>
                  <td className="p-0">
                    <input
                      id={`item-${item.id}-desc`}
                      type="text"
                      value={item.desc}
                      placeholder="Descripción del servicio"
                      onChange={e => onItemChange(item.id, 'desc', e.target.value)}
                      onKeyDown={e => handleKeyDown(e, item.id, 'desc')}
                      className="w-full px-3 py-3 border-none text-sm bg-transparent text-[#223548] outline-none focus:bg-gray-50"
                      data-testid={`input-item-desc-${idx}`}
                    />
                  </td>
                  <td className="p-0 text-center">
                    <input
                      id={`item-${item.id}-qty`}
                      type="number"
                      value={item.qty}
                      min="1"
                      onChange={e => onItemChange(item.id, 'qty', parseFloat(e.target.value) || 0)}
                      onFocus={e => { if (e.target.value === '1' || e.target.value === '0') e.target.select(); }}
                      onKeyDown={e => handleKeyDown(e, item.id, 'qty')}
                      className="w-full px-3 py-3 border-none text-sm bg-transparent text-[#223548] outline-none focus:bg-gray-50 text-center"
                      data-testid={`input-item-qty-${idx}`}
                    />
                  </td>
                  <td className="p-0 text-right">
                    <input
                      id={`item-${item.id}-price`}
                      type="number"
                      value={item.price}
                      min="0"
                      step="0.01"
                      onChange={e => onItemChange(item.id, 'price', parseFloat(e.target.value) || 0)}
                      onFocus={e => { if (e.target.value === '0') e.target.select(); }}
                      onKeyDown={e => handleKeyDown(e, item.id, 'price')}
                      className="w-full px-3 py-3 border-none text-sm bg-transparent text-[#223548] outline-none focus:bg-gray-50 text-right"
                      data-testid={`input-item-price-${idx}`}
                    />
                  </td>
                  <td className="text-right py-3 px-3 font-bold bg-[#F5F6F7] text-[#223548]">{total}</td>
                  <td className="p-0">
                    <button
                      onClick={() => onDeleteRow(item.id)}
                      className="w-full py-3 px-2 bg-transparent border-none text-[#BB0000] font-bold cursor-pointer hover:bg-red-50 transition-colors"
                      data-testid={`button-delete-item-${idx}`}
                    >✕</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
