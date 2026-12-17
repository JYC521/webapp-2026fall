export default function Skeleton({ label = "載入中", rows = 2 }) {
  return (
    <div className="skeleton" role="status">
      <span className="visually-hidden">{label}</span>
      {Array.from({ length: rows }, (_, i) => <span className="skeleton-row" aria-hidden="true" key={i} />)}
    </div>
  );
}
