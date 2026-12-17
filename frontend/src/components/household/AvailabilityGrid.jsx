import { availabilitySlots } from "../../lib/household";
import { shortDate } from "../../lib/format";
import Icon from "../ui/Icon";

export default function AvailabilityGrid({ day, events, members }) {
  const active = members.filter(m => m.status === "active");
  const ids = new Set(active.map(m => m.id));
  const slots = availabilitySlots(events.filter(e => ids.has(e.row.member_id)), day);
  return (
    <section className="block availability-grid">
      <div className="block-head">
        <h2 className="block-title">{shortDate(day)} 室友空檔</h2>
        <span className="block-note">✓ 有空　— 未登記</span>
      </div>
      {slots.length === 0 ? <p className="empty">這天還沒有啟用中的室友登記空檔。</p> : (
        <div className="slot-scroll" tabIndex={0} role="region" aria-label="室友空檔表">
          <table>
            <thead>
              <tr>
                <th scope="col">時段</th>
                {active.map(m => <th key={m.id} scope="col">{m.username}</th>)}
              </tr>
            </thead>
            <tbody>
              {slots.map(slot => (
                <tr key={slot.from}>
                  <th scope="row">{slot.from} – {slot.until}</th>
                  {active.map(m => slot.ids.has(m.id)
                    ? <td key={m.id} className="available"><Icon name="check" /><span className="visually-hidden">有空</span></td>
                    : <td key={m.id}><span aria-hidden="true">—</span><span className="visually-hidden">未登記</span></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
