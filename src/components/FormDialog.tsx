import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X, type LucideIcon } from 'lucide-react';

export function FormDialog({ title, Icon, closeLabel, onClose, children }: {
  title: string;
  Icon: LucideIcon;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} className="form-dialog" aria-labelledby={titleId} onCancel={(event) => {
      event.preventDefault();
      onClose();
    }}>
      <header className="app-popup-header form-dialog-title">
        <span className="workspace-tile-icon" data-tone="green"><Icon size={22} aria-hidden="true" /></span>
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="popup-close" aria-label={closeLabel} onClick={onClose}>
          <X size={20} aria-hidden="true" />
        </button>
      </header>
      {children}
    </dialog>
  );
}
