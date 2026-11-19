export default function ErrorMessage({ message }) {
  if (!message) return null;
  return <div className="alert alert-danger border-0 shadow-sm d-flex align-items-center gap-2" role="alert"><strong>Unable to continue.</strong><span>{message}</span></div>;
}
