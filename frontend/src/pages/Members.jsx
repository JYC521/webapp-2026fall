import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { api } from "../lib/api";
import ConfirmDialog from "../components/ConfirmDialog";
import Avatar from "../components/ui/Avatar";

function DeleteGroup({ group }) {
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

  return (
    <section className="block delete-group">
      <h2 className="block-title">群組管理</h2>
      <p>刪除後，所有成員都會失去這個群組的紀錄。此操作無法復原。</p>
      <button className="quiet danger" onClick={() => setOpen(true)}>刪除群組</button>
      {open && (
        <ConfirmDialog danger title="永久刪除群組？" busy={busy}
          confirmLabel={busy ? "刪除中…" : "永久刪除"} confirmDisabled={!acknowledged}
          onCancel={cancel} onConfirm={remove}>
          <p>你即將刪除「<strong>{group.name}</strong>」。</p>
          <p>所有成員的未結支出、分攤、結算紀錄、共居行程與站內通知都會一起刪除，邀請連結也會失效。</p>
          <label className="check">
            <input type="checkbox" checked={acknowledged} disabled={busy}
              onChange={e => setAcknowledged(e.target.checked)} />
            我了解刪除後無法復原
          </label>
          {error && <p className="notice" role="alert">{error}</p>}
        </ConfirmDialog>
      )}
    </section>
  );
}

export default function Members() {
  const { group, groupId, me, run } = useOutletContext();
  const [invite, setInvite] = useState(null);
  const [removing, setRemoving] = useState(null);

  const createInvite = () =>
    run(async () => {
      const { token, expires_at } = await api(`/groups/${groupId}/invites`, { method: "POST" });
      setInvite({ url: `${location.origin}/join/${token}`, expires: expires_at.slice(0, 10) });
    });

  const setStatus = (memberId, status) =>
    run(() =>
      api(`/groups/${groupId}/members/${memberId}`, { method: "PATCH", body: { status } })
    );

  function remove() {
    const member = removing;
    setRemoving(null);
    setStatus(member.id, "removed");
  }

  return (
    <div className="block receipt-book">
      <section className="block member-list">
        <div className="block-head">
          <h2 className="block-title">成員</h2>
          <span className="block-note">{group.members.length} 人</span>
        </div>

        <ul className="rows">
          {group.members.map((m) => {
            const tags = [
              m.id === me ? "你" : null,
              m.is_admin ? "管理員" : null,
              m.status === "deactivated" ? "已停用" : null,
            ].filter(Boolean);
            return (
              <li key={m.id} className="row">
                <div className="row-main member-info">
                  <Avatar member={m} />
                  <div>
                    <span className="row-title">{m.username}</span>
                    {tags.length > 0 && <span className="row-meta">{tags.join("、")}</span>}
                  </div>
                </div>
                {m.id !== me && (
                  <div className="row-actions">
                    <button
                      className="quiet"
                      onClick={() =>
                        setStatus(m.id, m.status === "active" ? "deactivated" : "active")
                      }
                    >
                      {m.status === "active" ? "停用" : "啟用"}
                    </button>
                    {group.i_am_admin && (
                      <button className="quiet danger" onClick={() => setRemoving(m)}>
                        移出群組
                      </button>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <div className="inline-form">
          {invite ? (
            <input readOnly value={invite.url} onFocus={(e) => e.target.select()} aria-label="邀請連結" />
          ) : null}
          <button
            onClick={() =>
              invite ? navigator.clipboard?.writeText(invite.url) : createInvite()
            }
          >
            {invite ? "複製連結" : "產生邀請連結"}
          </button>
        </div>
        {invite && (
          <p className="empty after">把連結傳給室友，對方登入後就會加入。{invite.expires} 前有效。</p>
        )}

        <p className="empty after">
          停用的成員不會出現在新項目中，既有未結款項仍照常計算。移出群組則會解除對方的存取權，
          但他記過的項目與分攤紀錄都會保留。
        </p>

        {/* 移出後對方要重新被邀請才能回來，先確認 */}
        {removing && (
          <ConfirmDialog danger title="移出群組" onCancel={() => setRemoving(null)} onConfirm={remove}>
            <p>確定要把 {removing.username} 移出群組嗎？</p>
            <p>對方將無法再看到這個群組，需要重新邀請。</p>
          </ConfirmDialog>
        )}
      </section>
      {group.i_am_admin && <DeleteGroup group={group} />}
    </div>
  );
}
