export function TextField({ label, name, value, onChange, type = "text", required = false, options, disabled = false }) {
  return <div className="col-md-6"><label className="form-label" htmlFor={name}>{label}{required && " *"}</label>
    {options ? <select className="form-select" id={name} name={name} value={value} onChange={onChange} disabled={disabled}>{options.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select> : <input className="form-control" id={name} name={name} type={type} value={value} onChange={onChange} disabled={disabled} required={required} />}
  </div>;
}

export function TextAreaField({ label, name, value, onChange }) {
  return <div className="col-12"><label className="form-label" htmlFor={name}>{label}</label><textarea className="form-control" id={name} name={name} rows="3" value={value} onChange={onChange} /></div>;
}
