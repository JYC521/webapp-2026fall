import { eventDay, eventsOn, shiftDay, weekDays } from "../../lib/household";
import truck from "../../assets/garbage-truck.svg";
import { shortDate } from "../../lib/format";

const days = ["一", "二", "三", "四", "五", "六", "日"];
const kinds = { free: "空檔", truck: "垃圾車", chore: "家務", alert: "待協調" };

export default function WeekCalendar({ day, today, events, onSelect }) {
  const week = weekDays(day);
  const attention = events.filter(e => e.uncovered);
  return (
    <section className="block planner">
      <div className="block-head">
        <h2 className="block-title">共居行事曆</h2>
        <span className="block-note">台北時間</span>
      </div>
      <div className="week-nav">
        <button className="ghost" aria-label="上一週" onClick={() => onSelect(shiftDay(day, -7))}>‹</button>
        <strong aria-live="polite">
          {week[0].slice(0, 4)} 年 {shortDate(week[0])} – {week[6].slice(0, 4) !== week[0].slice(0, 4) && week[6].slice(0, 4) + " 年 "}{shortDate(week[6])}
        </strong>
        <button className="ghost" aria-label="下一週" onClick={() => onSelect(shiftDay(day, 7))}>›</button>
        <button className="quiet" onClick={() => onSelect(today)}>今天</button>
      </div>
      <div className="week-days">
        {week.map((date, i) => {
          const items = eventsOn(events, date);
          const markers = new Set(items.map(e => e.uncovered ? "alert" : e.kind));
          const label = [...markers].map(type => kinds[type]).join("、");
          return (
            <button key={date} className="day-button" aria-pressed={date === day}
              aria-current={date === today ? "date" : undefined}
              aria-label={`${date} 週${days[i]}，${label || "無行程"}`} onClick={() => onSelect(date)}>
              <span>{days[i]}</span>
              <strong>{Number(date.slice(-2))}</strong>
              <span className="day-dots" aria-hidden="true">
                {[...markers].map(type => <i key={type} className={type} />)}
              </span>
            </button>
          );
        })}
      </div>
      <div className="week-key">
        {Object.entries(kinds).map(([type, label]) => <span key={type}><i className={type} />{label}</span>)}
      </div>
      {attention.length > 0 && (
        <button className="coordination" onClick={() => onSelect(eventDay(attention[0].start), true)}>
          <img src={truck} width="48" height="28" alt="" />
          <span>{attention.length} 班垃圾車待協調 · 查看 {shortDate(eventDay(attention[0].start))} 車班 ›</span>
        </button>
      )}
    </section>
  );
}
