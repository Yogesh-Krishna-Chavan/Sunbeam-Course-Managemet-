export default function Notice({ message, type = "success" }) {
  if (!message) return null;
  return <div className={`alert alert-${type}`} role="status">{message}</div>;
}
