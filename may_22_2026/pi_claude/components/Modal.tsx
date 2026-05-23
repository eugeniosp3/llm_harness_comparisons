'use client';
import { useEffect } from 'react';

export function Modal({
  open,
  onClose,
  children,
  title,
  size = 'md',
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const widths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl' };
  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
      style={{ background: 'rgba(2,2,4,0.6)', backdropFilter: 'blur(8px)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`glass-strong rounded-2xl w-full ${widths[size]} hairline relative`}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <div className="px-6 pt-5 pb-3 flex items-center justify-between border-b" style={{ borderColor: 'var(--line)' }}>
            <h3 className="font-display text-xl tracking-tight" style={{ letterSpacing: '-0.01em' }}>{title}</h3>
            <button className="btn btn-ghost text-[12px] py-1 px-2" onClick={onClose} aria-label="Close">esc</button>
          </div>
        )}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
