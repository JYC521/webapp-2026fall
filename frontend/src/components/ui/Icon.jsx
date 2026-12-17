const paths = {
  bell: "M4 17h16l-2-4V9a6 6 0 0 0-12 0v4ZM10 20q2 3 4 0M12 3V1",
  logout: "M10 3H4v18h6M9 12h12m-5-5 5 5-5 5",
  pay: "M5 19 19 5M6 5h13v13",
  get: "M19 5 5 19M5 6v13h13",
  due: "M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-8 3v3m0 2v.1",
  chore: "M3 11l9-8 9 8M5 10v11h14V10M9 15l2 2 4-4",
  truck: "M2 6h12v11H8m-4 0H2V6m12 4h5l3 4v3h-2m-6 0h2M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
  board: "M8 5H4v16h16V5h-4M8 3h8v5H8zM8 12h8m-8 4h5",
  check: "M4 12l5 5L20 6",
  chat: "M21 11a9 8 0 1 0-12 7.5L8 22q13-5 13-11ZM8 11h.1m3.9 0h.1m3.9 0h.1",
};

export default function Icon({ name, size = 18 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
