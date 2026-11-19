export default function ConfirmModal({ item, onCancel, onConfirm, submitting }) {
  if (!item) return null;
  const nextStatus = item.isActive ? "deactivate" : "activate";
  return (
    <div className="modal d-block" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header"><h2 className="modal-title fs-5" id="confirm-title">Confirm status change</h2></div>
          <div className="modal-body">Are you sure you want to {nextStatus} {item.firstName} {item.lastName}?</div>
          <div className="modal-footer">
            <button className="btn btn-outline-secondary" type="button" onClick={onCancel} disabled={submitting}>Cancel</button>
            <button className="btn btn-primary" type="button" onClick={onConfirm} disabled={submitting}>
              {submitting ? "Saving..." : "Confirm"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
