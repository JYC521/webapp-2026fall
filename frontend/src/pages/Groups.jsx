import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, currentUsername } from "../lib/api";
import { money } from "../lib/format";
import { useDashboard } from "../hooks/useDashboard";
import LineBindingCard from "../components/LineBindingCard";

/** 總覽：所有群組加總的應付、應收。 */
function Overview({ groups, board }) {
  const count = groups?.length ?? 0;
  return (
    <section className="overview" aria-label="總覽">
      <p className="overview-hello">{currentUsername()}，這是你目前在各群組的帳。</p>
      <div className="overview-figures">
        <div className="overview-figure">
          <span className="overview-label">你應付</span>
          <span className={board.owe > 0 ? "figure debit" : "figure"}>
            {board.ready ? money(board.owe) : "—"}
          </span>
        </div>
        <div className="overview-figure">
          <span className="overview-label">你應收</span>
          <span className="figure">{board.ready ? money(board.owed) : "—"}</span>
        </div>
      </div>
      <p className="overview-note">
        {!board.ready
          ? "整理各群組的帳中"
          : `合計 ${count} 個群組還沒結算的項目${board.failed ? `，其中 ${board.failed} 個群組載入失敗` : ""}。` +
            (board.todos.some((t) => t.kind === "pay" || t.kind === "get")
              ? "已結算、等待確認收款的轉帳列在待辦。"
              : "")}
      </p>
    </section>
  );
}

/** 待辦：跨群組、需要我動手的事，點了直接到對應的畫面。 */
function Todos({ board, multiGroup }) {
  return (
    <section className="block">
      <div className="block-head">
        <h2 className="block-title">待辦</h2>
        {board.ready && board.todos.length > 0 && (
          <span className="block-note">{board.todos.length} 件</span>
        )}
      </div>
      {!board.ready ? (
        <p className="empty">載入中</p>
      ) : board.todos.length === 0 ? (
        <p className="empty">目前沒有要處理的事。新的付款、到期項目和家務會出現在這裡。</p>
      ) : (
        <ul className="rows">
          {board.todos.map((t) => (
            <li key={`${t.groupId}-${t.key}`} className="row todo-row">
              <span className={`todo-tag ${t.kind}`}>{t.tag}</span>
              <div className="row-main">
                <Link className="row-title row-link" to={t.to}>
                  {t.title}
                </Link>
                <span className={t.urgent ? "row-meta urgent" : "row-meta"}>
                  {multiGroup ? `${t.groupName}，${t.note}` : t.note}
                </span>
              </div>
              {t.amount !== undefined && (
                <span className={t.kind === "get" ? "figure" : "figure debit"}>{money(t.amount)}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** 群組近況：每一戶我的應付應收（只算未結算項目）、未讀通知、未結項目數與下一班垃圾車。 */
function GroupRow({ group, detail }) {
  const ok = detail && !detail.failed;
  const facts = detail?.failed
    ? ["近況載入失敗"]
    : detail
      ? [
          detail.unsettledCount > 0 ? `${detail.unsettledCount} 筆未結項目` : "沒有未結項目",
          detail.nextTruck ? `下一班垃圾車 ${detail.nextTruck}` : null,
        ].filter(Boolean)
      : ["載入中"];

  return (
    <li className="row group-row">
      <div className="row-main">
        <span className="group-name">
          <Link className="row-title row-link" to={`/g/${group.id}`}>
            {group.name}
          </Link>
          {detail?.unread > 0 && (
            <span className="count" aria-label={`${detail.unread} 則未讀通知`}>{detail.unread}</span>
          )}
        </span>
        <span className="row-meta">{group.members.map((m) => m.username).join("、")}</span>
        <span className="row-meta">{facts.join("，")}</span>
      </div>
      {ok && (
        <span className="group-net">
          {detail.owe === 0 && detail.owed === 0 && <span className="group-net-label">已結清</span>}
          {detail.owe > 0 && (
            <span className="group-net-line">
              <span className="group-net-label">應付</span>
              <span className="figure debit">{money(detail.owe)}</span>
            </span>
          )}
          {detail.owed > 0 && (
            <span className="group-net-line">
              <span className="group-net-label">應收</span>
              <span className="figure">{money(detail.owed)}</span>
            </span>
          )}
        </span>
      )}
    </li>
  );
}

export default function Groups() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const board = useDashboard(groups);

  useEffect(() => {
    api("/groups").then(setGroups).catch((err) => setError(err.message));
  }, []);

  async function create(e) {
    e.preventDefault();
    setError("");
    try {
      const group = await api("/groups", { method: "POST", body: { name } });
      setName("");
      navigate(`/g/${group.id}`);
    } catch (err) {
      setError(err.message);
    }
  }

  const hasGroups = groups?.length > 0;

  return (
    <div className="dashboard">
      {hasGroups && <Overview groups={groups} board={board} />}

      <div className={hasGroups ? "dash-grid" : undefined}>
        {hasGroups && (
          <main className="sheet">
            <Todos board={board} multiGroup={groups.length > 1} />
          </main>
        )}

        <aside className="sheet">
          <section className="block">
            <div className="block-head">
              <h2 className="block-title">你的群組</h2>
              {hasGroups && <span className="block-note">{groups.length} 個</span>}
            </div>

            {groups === null ? (
              <p className="empty">{error ? "" : "載入中"}</p>
            ) : groups.length === 0 ? (
              <p className="empty">尚未加入任何群組。建立一個開始記帳，或請室友傳邀請連結給你。</p>
            ) : (
              <ul className="rows">
                {groups.map((g) => (
                  <GroupRow key={g.id} group={g} detail={board.details[g.id]} />
                ))}
              </ul>
            )}

            <form onSubmit={create} className="inline-form">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：民生東路 3F"
                aria-label="群組名稱"
                required
              />
              <button type="submit">建立群組</button>
            </form>

            {error && <p className="notice">{error}</p>}
          </section>

          <LineBindingCard />
        </aside>
      </div>
    </div>
  );
}
