export default function Panel({ title, children, className = '', ...props }) {
  return (
    <section className={`panel ${className}`.trim()} {...props}>
      {title && <h2>{title}</h2>}
      {children}
    </section>
  );
}
