export default function StatusBadge({ isActive }) {
  return (
    <span className={`badge text-bg-${isActive ? "success" : "secondary"}`}>
      {isActive ? "Active" : "Inactive"}
    </span>
  );
}
