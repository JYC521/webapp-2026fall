import { useEffect, useRef } from "react";

export default function ConfirmDialog({
  title, children, onCancel, onConfirm, danger = false,
  confirmLabel = "確認", confirmDisabled = false, busy = false,
}) {
  const dialog = useRef(null);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="confirm-dialog" data-danger={danger}
      aria-labelledby="confirm-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
    >
      <h2 id="confirm-title">{title}</h2>
      {children}
      <div className="actions">
        <button type="button" className="ghost" disabled={busy} onClick={onCancel}>取消</button>
        <button type="button" disabled={busy || confirmDisabled} onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </dialog>
  );
}
