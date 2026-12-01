export default function PageTitle({ title, description, children }) {
  return (
    <section className="page-title">
      <div className="page-title-cabecera">
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>

      {children && <div className="page-title-contenido">{children}</div>}
    </section>
  );
}