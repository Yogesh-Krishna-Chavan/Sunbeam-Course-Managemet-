export default function Loading({ label = "Loading..." }) {
  return (
    <div className="loading-state" role="status">
      <div className="spinner-border text-primary" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
