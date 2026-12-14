// Figma component "Modal": dialog with title, content and actions. Closes on Escape and on click outside.
import { useEffect, type ReactNode } from 'react';
import { IconButton, Button } from './Button';

export function Modal({ title, onClose, children, size }: { title: string; onClose: () => void; children: ReactNode; size?: 'sm' }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="overlay" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${size === 'sm' ? 'sm' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="card-head">
          <h2 className={size === 'sm' ? 'h3' : 'h2'}>{title}</h2>
          <IconButton icon="close" label="Close" plain onClick={onClose} />
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({ title, text, confirmLabel = 'Delete', onConfirm, onClose }: { title: string; text: string; confirmLabel?: string; onConfirm: () => void; onClose: () => void }) {
  return (
    <Modal title={title} onClose={onClose} size="sm">
      <p className="body-m muted">{text}</p>
      <div className="modal-actions spread">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="danger" onClick={() => { onConfirm(); onClose(); }} autoFocus>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}
