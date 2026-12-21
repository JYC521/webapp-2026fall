import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { api } from "./api";
import ConfirmDialog from "./ConfirmDialog";

export default function GroupSettings() {
  const { group } = useOutletContext();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function cancel() {
    setOpen(false);
    setAcknowledged(false);
    setError("");
  }

  async function remove() {
    if (!acknowledged || busy) return;
    setBusy(true);
    setError("");
    try {
      await api(`/groups/${group.id}`, { method: "DELETE" });
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (!group.i_am_admin) {
    return (
      <section className="block">
        <h2 className="block-title">群組管理</h2>
        <p className="empty">只有群組建立者可以管理群組。</p>
      </section>
    );
  }

  return (
    <section className="block">
      <h2 className="block-title">群組管理</h2>
      <p className="empty">刪除後，所有成員都會失去這個群組的紀錄。此操作無法復原。</p>
      <button className="quiet danger" onClick={() => setOpen(true)}>刪除群組</button>
      {open && (
        <ConfirmDialog title="永久刪除群組？" busy={busy}
          confirmLabel={busy ? "刪除中…" : "永久刪除"} confirmDisabled={!acknowledged}
          onCancel={cancel} onConfirm={remove}>
          <p>你即將刪除「<strong>{group.name}</strong>」。</p>
          <p>所有成員的未結支出、分攤、結算紀錄、共居行程與站內通知都會一起刪除，邀請連結也會失效。</p>
          <label className="check">
            <input type="checkbox" checked={acknowledged} disabled={busy}
              onChange={(e) => setAcknowledged(e.target.checked)} />
            我了解刪除後無法復原
          </label>
          {error && <p className="notice" role="alert">{error}</p>}
        </ConfirmDialog>
      )}
    </section>
  );
}
