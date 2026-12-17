const colors = ["#dceaf9", "#f9dfca", "#ccebe1", "#e6dff7", "#fae9b6", "#f7dbe1"];
const segmenter = new Intl.Segmenter("zh-TW", { granularity: "grapheme" });

// 頭像旁保留完整姓名，讀屏軟體可略過裝飾用的首字。
export default function Avatar({ member, size = 36 }) {
  const initial = segmenter.segment(member.username.trim()).containing(0)?.segment ?? "?";
  return (
    <span
      className="avatar"
      aria-hidden="true"
      style={{ "--avatar-size": `${size}px`, backgroundColor: colors[member.id % colors.length] }}
    >
      {initial}
    </span>
  );
}

export function AvatarGroup({ members, max = 4, size = 32 }) {
  return (
    <span className="avatar-group" aria-hidden="true">
      {members.slice(0, max).map((member) => (
        <Avatar key={member.id} member={member} size={size} />
      ))}
      {members.length > max && (
        <span className="avatar avatar-more" style={{ "--avatar-size": `${size}px` }}>
          +{members.length - max}
        </span>
      )}
    </span>
  );
}
