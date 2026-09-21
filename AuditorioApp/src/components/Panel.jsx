export default function Panel({ title, className = "", footer, children }) {
  return (
    <section className={`panel ${className}`}>
      {title ? <h3 className="panel__title">{title}</h3> : null}
      <div className="panel__body">{children}</div>
      {footer ? <div className="panel__footer">{footer}</div> : null}
    </section>
  );
}
