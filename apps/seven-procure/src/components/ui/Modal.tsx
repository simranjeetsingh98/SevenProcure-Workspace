'use client';

import { useEffect } from 'react';
import { Icon } from '@/components/ui/Icon';

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  width = 480,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  width?: number;
}) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6" style={{ background: 'rgba(63,74,88,.32)' }} onMouseDown={onClose}>
      <div
        onMouseDown={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl w-full max-h-[88vh] overflow-y-auto animate-fadeUp"
        style={{ maxWidth: width, boxShadow: '0 24px 64px rgba(63,74,88,.24)' }}
      >
        <div className="flex items-start justify-between px-6 py-5 border-b border-ink/[.08] sticky top-0 bg-white rounded-t-2xl">
          <div>
            <div className="font-semibold text-[17px] text-ink">{title}</div>
            {subtitle && <div className="text-[12.5px] text-muted mt-1">{subtitle}</div>}
          </div>
          <div onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer text-muted hover:bg-canvas flex-shrink-0">
            <Icon name="close" size={20} />
          </div>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
