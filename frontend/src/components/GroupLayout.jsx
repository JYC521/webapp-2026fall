import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useParams } from "react-router-dom";
import { api } from "../lib/api";
import { useGroupInbox } from "../hooks/useGroupInbox";
import Skeleton from "./ui/Skeleton";
import Icon from "./ui/Icon";
import NamePlate from "./ui/NamePlate";
import { AvatarGroup } from "./ui/Avatar";

/** 群組分頁共用同一份資料。 */
export default function GroupLayout() {
  const { groupId } = useParams();
  return <GroupView key={groupId} groupId={groupId} />;
}

function GroupNav({ groupId, inbox }) {
  const nav = useRef(null);
  const { pathname } = useLocation();

  // 連結寬度會隨字型、未讀數和螢幕寬度改變。
  useLayoutEffect(() => {
    const element = nav.current;
    const active = element.querySelector('a[aria-current="page"]');
    if (!active) return;
    function align() {
      element.style.setProperty("--tab-x", `${active.offsetLeft}px`);
      element.style.setProperty("--tab-y", `${active.offsetTop + active.offsetHeight - 3}px`);
      element.style.setProperty("--tab-width", `${active.offsetWidth}px`);
    }
    align();
    const observer = new ResizeObserver(align);
    observer.observe(element);
    for (const link of element.children) observer.observe(link);
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <nav ref={nav} className="screen-nav" aria-label="群組畫面">
      <NavLink to={`/g/${groupId}`} end>
        帳本
      </NavLink>
      <NavLink to={`/g/${groupId}/history`}>結算紀錄</NavLink>
      <NavLink to={`/g/${groupId}/members`}>成員</NavLink>
      <NavLink to={`/g/${groupId}/household`}>共居</NavLink>
      <NavLink to={`/g/${groupId}/notifications`}>
        通知
        {inbox?.unread_count > 0 && (
          <span className="count" aria-label={`${inbox.unread_count} 則未讀`}>
            {inbox.unread_count}
          </span>
        )}
      </NavLink>
    </nav>
  );
}

function GroupView({ groupId }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const actionError = useRef(null);
  useEffect(() => {
    if (error) actionError.current?.scrollIntoView({ block: "nearest" });
  }, [error]);
  const nextRequest = useRef(0);
  const appliedRequest = useRef(0);

  const fetchGroup = useCallback(async (signal) => {
    const requestId = ++nextRequest.current;
    const options = { signal };
    const [group, expenses, debts, settlements] = await Promise.all([
      api(`/groups/${groupId}`, options),
      api(`/groups/${groupId}/expenses`, options),
      api(`/groups/${groupId}/balance`, options),
      api(`/groups/${groupId}/settlements`, options),
    ]);
    return { requestId, data: { group, expenses, debts, settlements } };
  }, [groupId]);

  const applyGroup = useCallback(({ requestId, data }) => {
    // Live updates and local actions may finish in a different order.
    if (requestId < appliedRequest.current) return;
    appliedRequest.current = requestId;
    setData(data);
  }, []);

  const refreshFromInbox = useCallback(async (signal) => {
    try {
      const result = await fetchGroup(signal);
      if (!signal.aborted) applyGroup(result);
    } catch {
      // A refresh failure should not replace the user's current view or stop notifications.
    }
  }, [fetchGroup, applyGroup]);
  const { inbox, inboxError, toast, accessLost } = useGroupInbox(groupId, refreshFromInbox);

  useEffect(() => {
    const controller = new AbortController();
    fetchGroup(controller.signal).then(
      (result) => {
        if (controller.signal.aborted) return;
        applyGroup(result);
        setError("");
      },
      (err) => {
        if (!controller.signal.aborted) setError(err.message);
      },
    );
    return () => controller.abort();
  }, [fetchGroup, applyGroup]);

  /** 執行一個動作後重新載入。成功回傳 true，失敗顯示訊息並回傳 false。 */
  const run = useCallback(
    async (fn) => {
      setError("");
      try {
        if (fn) await fn();
        applyGroup(await fetchGroup());
        setError("");
        return true;
      } catch (err) {
        setError(err.message);
        return false;
      }
    },
    [fetchGroup, applyGroup]
  );
  const reload = useCallback(() => run(), [run]);

  if (accessLost || !data || String(data.group.id) !== groupId) {
    const message = accessLost ? "群組已刪除，或你已無法存取此群組。" : error;
    return (
      <>
        <Link className="crumb" to="/">
          所有群組
        </Link>

        <main className="sheet">
          <div className="block">
            {message ? <p className="notice" role="alert">{message}</p> : <Skeleton label="載入群組中" rows={4} />}
          </div>
        </main>
      </>
    );
  }

  const { group } = data;
  const nameOf = (id) => group.members.find((m) => m.id === id)?.username ?? `成員 ${id}`;

  return (
    <>
      <Link className="crumb" to="/">
        所有群組
      </Link>

      {/* 群組名稱做成藍底白字的門牌：這一戶是誰家 */}
      <header className="house-head">
        <NamePlate as="div">
          <h1 className="plate-name">{group.name}</h1>
        </NamePlate>
        <div className="roster">
          <AvatarGroup members={group.members} />
          <span>
            {group.members.length} 位住戶：{group.members.map((m) => m.username).join("、")}
          </span>
        </div>
      </header>

      <GroupNav groupId={groupId} inbox={inbox} />

      <main className="sheet">
        <Outlet context={{ ...data, inbox, inboxError, groupId, me: group.my_member_id, nameOf, run, reload }} />

        {error && (
          <div className="block">
            <p className="notice" ref={actionError} role="alert">{error}</p>
          </div>
        )}
      </main>
      {toast && (
        <aside className="inbox-toast">
          <Icon name="bell" size={22} />
          <p role="status">{toast}</p>
          <Link to={`/g/${groupId}/notifications`}>查看通知</Link>
        </aside>
      )}
    </>
  );
}
