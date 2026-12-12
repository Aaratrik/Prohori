/** Heading block used at the top of each section page. */
export default function PageHeader({ sub, title, desc }: { sub?: string; title: string; desc?: string }) {
  return (
    <div className="section-header">
      {sub && <span className="section-subtitle">{sub}</span>}
      <h1 className="section-title">{title}</h1>
      {desc && <p className="section-desc">{desc}</p>}
    </div>
  );
}
