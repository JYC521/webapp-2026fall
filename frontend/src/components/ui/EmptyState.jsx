// 共用門牌藍描邊，插畫不承載操作或狀態文字。
const drawings = {
  keys: (
    <>
      <path fill="#ffcc62" d="M47 15a14 14 0 1 1-15 22L14 55v8h9v-5h6v-6h6l7-8a15 15 0 0 0 5-29Z" />
      <circle cx="47" cy="28" r="4" fill="#fffdf5" />
      <path fill="#e3f0ff" d="m54 42 20-17 19 17v21H54Z" />
      <path d="m49 44 25-22 24 22M68 63V48h12v15" />
      <path d="M47 28C26 4 90-5 74 31" fill="none" />
      <circle cx="74" cy="33" r="2" fill="#fff" />
    </>
  ),
  wallet: (
    <>
      <path fill="#cce0f5" d="M22 30Q22 25 28 24L78 13Q82 12 82 17V55H23Z" />
      <rect x="22" y="29" width="68" height="35" rx="6" fill="#f7af85" />
      <path d="M29 35h53M29 58h53" strokeDasharray="2 5" />
      <rect x="69" y="40" width="25" height="13" rx="4" fill="#fff2d5" />
      <circle cx="76" cy="46.5" r="2" fill="#1c4e8e" />
      <path d="M28 8v7m-9-2 4 4m14-4-4 4" />
    </>
  ),
  receipt: (
    <>
      <path fill="#fffef8" d="M32 10l6 4 6-4 6 4 6-4 6 4 6-4 6 4 6-4v54l-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4Z" />
      <path d="M42 23h28M42 32h12m12 0h4M42 41h12m12 0h4M42 50h21" />
      <path d="M79 44h14l-3-16a4 4 0 0 0-8 0Z" fill="#df8968" />
      <rect x="72" y="44" width="28" height="11" rx="3" fill="#ffcb8b" />
      <path d="M73 59h26" stroke="#b02a21" />
    </>
  ),
  mailbox: (
    <>
      <path fill="#f5c38e" d="M50 45h9v20h-9z" />
      <path fill="#94bce6" d="M32 48V27q0-13 14-13h29q14 0 14 14v20Z" />
      <path fill="#e7f3ff" d="M18 48V28a14 14 0 0 1 28 0v20Z" />
      <path d="M25 29h14M64 32V9h16v9H64" fill="#ff947a" />
      <path d="M39 65h32M76 62q8-12 16-10-1 9-16 10Z" fill="#83c8a2" />
    </>
  ),
  livingRoom: (
    <>
      <rect x="20" y="22" width="61" height="32" rx="9" fill="#a8cfee" />
      <path d="M51 23v20M25 57v7m50-7v7" />
      <rect x="28" y="30" width="17" height="15" rx="3" fill="#ffe39c" transform="rotate(-10 36 38)" />
      <path fill="#d2e6f9" d="M15 52V40a6 6 0 0 1 12 0v5h47v-5a6 6 0 0 1 12 0v12q0 6-6 6H21q-6 0-6-6Z" />
      <path fill="#87c599" d="M98 48Q81 38 89 28q9 4 9 20 0-21 11-22 5 12-11 22Z" />
      <path fill="#eda181" d="M90 48h16l-3 15H93Z" />
      <path d="M63 6v10m-5-5h10M36 7v6m-3-3h6" />
    </>
  ),
  calendar: (
    <>
      <rect x="23" y="16" width="66" height="47" rx="5" fill="#fffef7" />
      <path fill="#a9cdef" d="M23 30V20q0-4 5-4h56q5 0 5 4v10Z" />
      <path d="M39 10v12m34-12v12M34 40h5m9 0h5m9 0h5M34 50h5m9 0h5" />
      <circle cx="80" cy="51" r="14" fill="#b5e1c9" />
      <path d="M80 42v9l6 3" />
    </>
  ),
};

export default function EmptyState({ art, title, children }) {
  return (
    <div className="empty-state">
      <svg viewBox="0 0 112 76" width="112" height="76" aria-hidden="true"
        fill="none" stroke="#224d7c" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="56" cy="66" rx="44" ry="4" fill="#254462" opacity=".1" stroke="none" />
        {drawings[art]}
      </svg>
      <strong>{title}</strong>
      {children && <p className="empty">{children}</p>}
    </div>
  );
}
