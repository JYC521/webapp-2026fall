import EmptyState from "../ui/EmptyState";
import { useOutletContext } from "react-router-dom";
import { clock, eventDay, midnight } from "../../lib/household";
import { shortDate, taipeiStamp } from "../../lib/format";
import Icon from "../ui/Icon";

function RowActions({ onEdit, onDelete, children }) {
  if (!onEdit && !onDelete && !children) return null;
  return (
    <div className="row-actions">
      {children}
      {onEdit && <button className="quiet" onClick={onEdit}>編輯</button>}
      {onDelete && <button className="quiet danger" onClick={onDelete}>刪除</button>}
    </div>
  );
}

function ChoreCard({ row, actions }) {
  const { group, me, nameOf } = useOutletContext();
  const manage = row.created_by_member_id === me || group.i_am_admin;
  const { edit, remove, complete } = actions;
  return (
    <div className={row.completed_at ? "chore-card completed" : "chore-card"}>
      <div className="event-title">
        <strong>{row.title}</strong>
        <span className={row.completed_at ? "event-state done" : "event-state"}>
          {row.completed_at && <Icon name="check" size={15} />}
          {row.completed_at ? "已完成" : "待完成"}
        </span>
      </div>
      <span className="row-meta">{nameOf(row.assigned_member_id)} 負責
        {row.completed_at && `，完成於 ${taipeiStamp(row.completed_at)}`}
      </span>
      {row.rotation_member_ids && (
        <span className="row-meta">每週輪值：{row.rotation_member_ids.map(nameOf).join(" → ")}</span>
      )}
      <RowActions onEdit={manage ? () => edit("chores", row) : null}
        onDelete={manage ? () => remove("chores", row) : null}>
        {!row.completed_at && row.assigned_member_id === me && (
          <button className="quiet" onClick={() => complete(row)}>標記完成</button>
        )}
      </RowActions>
    </div>
  );
}

function GarbageScheduleCard({ event, actions }) {
  const { group, me, nameOf } = useOutletContext();
  const { row, assignment, uncovered } = event;
  const { active, edit, remove, changeAssignment, changingAssignment } = actions;
  const pending = assignment && !assignment.completed_at;
  const canCancel = pending && assignment.created_by_member_id === me && assignment.assigned_member_id === me;
  const canArrange = active && !assignment && !row.is_past;
  const hasCandidates = row.available_member_ids.length > 0;
  const needsReassignment = pending && !group.members.some(m =>
    m.id === assignment.assigned_member_id && m.status === "active");
  return (
    <>
      <div className="event-title">
        <strong>{row.location}</strong>
        <span className="event-state">
          {uncovered ? "待協調" : assignment ? (needsReassignment ? "請重新指派" : "已安排")
            : row.is_past ? "車班已過" : "待指派"}
        </span>
      </div>
      {uncovered && <span className="row-meta uncovered-status">目前無成員有空，請補登空檔、承接或協調換班。</span>}
      {needsReassignment && <span className="row-meta uncovered-status">負責成員已停用或移出，請重新指派。</span>}
      {!assignment && !row.is_past && hasCandidates && <span className="row-meta">可到場：{row.available_member_ids.map(nameOf).join("、")}</span>}
      <RowActions onEdit={() => edit("garbage-schedules", row)}
        onDelete={!pending ? () => remove("garbage-schedules", row) : null}>
        {canArrange && hasCandidates && <button className="quiet" onClick={() => edit("chores", {
          title: "倒垃圾", scheduled_at: row.arrives_at, garbage_schedule_id: row.id,
          assigned_member_id: row.available_member_ids[0],
        })}>指派倒垃圾</button>}
        {canArrange && !hasCandidates && (
          <>
            <button className="quiet" onClick={() => edit("availabilities", { starts_at: row.arrives_at })}>補登空檔</button>
            <button className="quiet" disabled={changingAssignment}
              onClick={() => changeAssignment(row)}>我可以倒垃圾</button>
          </>
        )}
        {canCancel && <button className="quiet" disabled={changingAssignment}
          onClick={() => changeAssignment(row, assignment)}>取消承接</button>}
      </RowActions>
      {assignment && <ChoreCard row={assignment} actions={actions} />}
    </>
  );
}

function AvailabilityCard({ row, actions }) {
  const { nameOf, me } = useOutletContext();
  const { active, edit, remove } = actions;
  const sameDay = eventDay(row.starts_at) === eventDay(row.ends_at);
  return (
    <>
      <strong>{nameOf(row.member_id)}</strong>
      <span className="row-meta">{sameDay ? clock(row.starts_at) : taipeiStamp(row.starts_at)}
        {" – "}{sameDay ? clock(row.ends_at) : taipeiStamp(row.ends_at)}</span>
      {row.member_id === me && (
        <RowActions onEdit={active ? () => edit("availabilities", row) : null}
          onDelete={() => remove("availabilities", row)} />
      )}
    </>
  );
}

const labels = { free: "空檔", truck: "垃圾車", chore: "家務" };

export default function DayTimeline({ day, events, actions }) {
  if (!events.length) {
    return (
      <EmptyState art="calendar" title={day ? "這天沒有行程。" : "還沒有共居行程。"}>
        {day ? "可切換日期或查看全部行程。" : "從上方新增空檔、垃圾車時間或家務。"}
      </EmptyState>
    );
  }
  return (
    <ol className="rows timeline">
      {events.map(event => {
        const { kind, row, start, uncovered } = event;
        const date = eventDay(start);
        return (
          <li key={`${kind}-${row.id}`} className={`timeline-event ${kind}${uncovered ? " uncovered" : ""}`}>
            <div className="event-time">
              {!day && <small>{date.slice(0, 4)}<br />{shortDate(date)}</small>}
              <time dateTime={new Date(start).toISOString()}>{day && start < midnight(day) ? "跨日" : clock(start)}</time>
            </div>
            <div className="event-content">
              <span className="event-kind"><Icon name={kind === "free" ? "due" : kind} size={16} />{labels[kind]}</span>
              {kind === "free" && <AvailabilityCard row={row} actions={actions} />}
              {kind === "truck" && <GarbageScheduleCard event={event} actions={actions} />}
              {kind === "chore" && <ChoreCard row={row} actions={actions} />}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
