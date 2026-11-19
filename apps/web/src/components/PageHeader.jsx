export default function PageHeader({ title, description, actions }) {
  return <div className="page-header mb-4"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{actions && <div className="page-header-actions">{actions}</div>}</div>;
}
