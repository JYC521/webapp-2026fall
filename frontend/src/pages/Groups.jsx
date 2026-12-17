import EmptyState from "../components/ui/EmptyState";
import Skeleton from "../components/ui/Skeleton";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, currentUsername } from "../lib/api";
import { money, taipeiStamp } from "../lib/format";
import { useDashboard } from "../hooks/useDashboard";
import LineBindingCard from "../components/LineBindingCard";
import Icon from "../components/ui/Icon";
import NamePlate from "../components/ui/NamePlate";
import { AvatarGroup } from "../components/ui/Avatar";

/** 總覽：所有群組加總的應付、應收。 */
function Overview({ groups, board }) {
  const [hour] = useState(() => Number(taipeiStamp(Date.now()).slice(11, 13)));
  const greeting = hour < 5 || hour >= 18 ? "晚安" : hour < 12 ? "早安" : "午安";
  const loaded = groups.length - board.failed;
  const showTotals = board.ready && loaded > 0;
  return (
    <section className="overview" aria-label="總覽">
      <div className="overview-intro">
        <h1 className="overview-hello">{greeting}，{currentUsername()}！</h1>
        <p className="overview-note">
          {!board.ready ? "正在整理各群組的帳…" : (
            <>
              {loaded > 0 && `${loaded} 個群組的未結款項。`}
              {board.failed > 0 && `有 ${board.failed} 個群組載入失敗。`}
              {board.todos.some((t) => t.kind === "pay" || t.kind === "get") &&
                "轉帳請見待辦。"}
            </>
          )}
        </p>
      </div>
      <div className="overview-figures">
        <div className="overview-figure memo">
          <span className="overview-label"><Icon name="pay" />你應付</span>
          <span className={board.owe > 0 ? "figure debit" : "figure"}>
            {showTotals ? money(board.owe) : "—"}
          </span>
        </div>
        <div className="overview-figure memo">
          <span className="overview-label"><Icon name="get" />你應收</span>
          <span className="figure">{showTotals ? money(board.owed) : "—"}</span>
        </div>
      </div>
    </section>
  );
}

/** 待辦：跨群組、需要我動手的事，點了直接到對應的畫面。 */
function Todos({ board, multiGroup }) {
  return (
    <section className="block bulletin">
      <div className="block-head">
        <h2 className="block-title"><Icon name="board" size={21} />待辦佈告欄</h2>
        {board.ready && board.todos.length > 0 && (
          <span className="block-note">{board.todos.length} 件</span>
        )}
      </div>
      {!board.ready ? (
        <Skeleton />
      ) : board.todos.length === 0 ? (
        board.failed ? (
          <p className="empty">部分群組無法載入，目前沒有可顯示的待辦。</p>
        ) : (
          <EmptyState art="livingRoom" title="目前沒有待辦！">
            付款提醒、到期項目和家務會出現在這裡。
          </EmptyState>
        )
      ) : (
        <ul className="rows">
          {board.todos.map((t) => (
            <li key={`${t.groupId}-${t.key}`} className={`row memo todo-row${t.urgent ? " urgent" : t.kind === "due" ? " upcoming" : ""}`}>
              <span className="todo-tag"><Icon name={t.kind} />{t.tag}</span>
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

  return (
    <li className="row group-row">
      <div className="row-main">
        <span className="group-name">
          <Link className="row-title row-link" to={`/g/${group.id}`}>
            <NamePlate size="medium">{group.name}</NamePlate>
          </Link>
          {detail?.unread > 0 && (
            <span className="count" aria-label={`${detail.unread} 則未讀通知`}>{detail.unread}</span>
          )}
        </span>
        <div className="roster">
          <AvatarGroup members={group.members} size={26} />
          <span>{group.members.map((m) => m.username).join("、")}</span>
        </div>
      </div>
      {ok && (
        <span className="group-net">
          {detail.owe === 0 && detail.owed === 0 && <span className="settled-label"><Icon name="check" size={14} />已結清</span>}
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
      <div className="group-facts">
        <span className="row-meta">
          {!detail ? "載入中" : detail.failed ? "近況載入失敗" :
            detail.unsettledCount ? `${detail.unsettledCount} 筆未結項目` : "沒有未結項目"}
        </span>
        {detail?.nextTruck && (
          <span className="row-meta"><Icon name="truck" size={15} />下一班垃圾車 {detail.nextTruck}</span>
        )}
      </div>
    </li>
  );
}

export default function Groups() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState(null);
  const [name, setName] = useState("");
  const [loadError, setLoadError] = useState("");
  const [createError, setCreateError] = useState("");
  const board = useDashboard(groups);

  useEffect(() => {
    api("/groups").then(setGroups).catch((err) => setLoadError(err.message));
  }, []);

  async function create(e) {
    e.preventDefault();
    setCreateError("");
    try {
      const group = await api("/groups", { method: "POST", body: { name } });
      setName("");
      navigate(`/g/${group.id}`);
    } catch (err) {
      setCreateError(err.message);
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

        <aside className="sheet block group-sidebar">
          <section className="memo my-groups" aria-labelledby="my-groups">
            <div className="block-head">
              <h2 className="block-title" id="my-groups">我的群組</h2>
              {hasGroups && <span className="block-note">{groups.length} 個</span>}
            </div>

            {loadError ? (
              <p className="notice" role="alert">{loadError}</p>
            ) : groups === null ? (
              <Skeleton />
            ) : groups.length === 0 ? (
              <EmptyState art="keys" title="尚未加入任何群組。">
                在下方建立群組，或請室友傳邀請連結給你。
              </EmptyState>
            ) : (
              <ul className="rows">
                {groups.map((g) => (
                  <GroupRow key={g.id} group={g} detail={board.details[g.id]} />
                ))}
              </ul>
            )}
          </section>

          <section className="memo new-group" aria-labelledby="new-group">
            <h2 className="block-title" id="new-group">
              <span aria-hidden="true">＋</span>新建群組
            </h2>
            <form onSubmit={create} className="inline-form">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="群組名稱，例如民生東路 3F"
                aria-label="群組名稱"
                required
              />
              <button type="submit">建立群組</button>
            </form>
            {createError && <p className="notice" role="alert">{createError}</p>}
          </section>

          <div className="memo line-note">
            <LineBindingCard />
          </div>
        </aside>
      </div>
    </div>
  );
}
