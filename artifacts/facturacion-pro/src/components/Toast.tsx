import { useEffect, useState } from "react";

export type ToastType = 'success' | 'error' | 'default';

export interface ToastMessage {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastProps {
  message: string;
  type: ToastType;
  onDone: () => void;
}

export function Toast({ message, type, onDone }: ToastProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setVisible(true), 10);
    const t2 = setTimeout(() => { setVisible(false); setTimeout(onDone, 300); }, 3000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [onDone]);

  const bg = type === 'success' ? 'bg-[#107E3E]' : type === 'error' ? 'bg-[#BB0000]' : 'bg-[#223548]';

  return (
    <div
      className={`fixed bottom-6 left-1/2 z-[5000] px-6 py-3.5 rounded-lg text-white font-semibold text-sm shadow-lg transition-all duration-300 ${bg} ${visible ? 'translate-x-[-50%] translate-y-0 opacity-100' : 'translate-x-[-50%] translate-y-20 opacity-0'}`}
      data-testid="toast-message"
    >
      {message}
    </div>
  );
}
