export default function Pagination({ meta, onPageChange }) {
  if (!meta || meta.totalPages <= 1) return null;
  return (
    <nav aria-label="Staff pages" className="d-flex justify-content-between align-items-center">
      <span className="text-muted small">{meta.total} staff members</span>
      <div className="btn-group">
        <button className="btn btn-outline-secondary" type="button" disabled={meta.page === 1} onClick={() => onPageChange(meta.page - 1)}>Previous</button>
        <span className="btn btn-outline-secondary disabled">Page {meta.page} of {meta.totalPages}</span>
        <button className="btn btn-outline-secondary" type="button" disabled={meta.page === meta.totalPages} onClick={() => onPageChange(meta.page + 1)}>Next</button>
      </div>
    </nav>
  );
}
