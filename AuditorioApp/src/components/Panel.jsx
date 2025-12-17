export default function Panel({ title, className = "", children }) {
  return (
    <section className={`panel ${className}`}>
      {title ? <h3 className="panel__title">{title}</h3> : null}
      <div className="panel__body">{children}</div>
    </section>
  );
}
