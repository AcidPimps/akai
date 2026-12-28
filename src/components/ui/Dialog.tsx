import type { ReactNode } from 'react';

interface DialogProps {
  open: boolean;
  title?: string;
  children: ReactNode;
  onClose?: () => void;
  onConfirm?: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

export function Dialog({
  open,
  title,
  children,
  onClose,
  onConfirm,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  danger = false,
}: DialogProps) {
  if (!open) return null;

  return (
    <div className="dialog-overlay" role="dialog" aria-modal="true" aria-label={title}>
      <div className="dialog">
        {title && <div className="dialog-title">{title}</div>}
        <div className="dialog-body">{children}</div>
        <div className="dialog-actions">
          {onClose && (
            <button className="btn-akai" onClick={onClose}>
              {cancelLabel}
            </button>
          )}
          {onConfirm && (
            <button className={danger ? 'btn-akai btn-danger' : 'btn-akai'} onClick={onConfirm}>
              {confirmLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
