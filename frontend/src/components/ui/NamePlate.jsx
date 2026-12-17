export default function NamePlate({ as: Tag = "span", size = "large", className = "", children }) {
  return (
    <Tag className={`plate plate-${size} ${className}`.trim()}>
      <span className="plate-bolts" aria-hidden="true" />
      {children}
    </Tag>
  );
}
