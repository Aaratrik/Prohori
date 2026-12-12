/** Heading block at the top of each section page. */
export default function PageHeader({ title, desc }: { sub?: string; title: string; desc?: string }) {
  return (
    <div className="section-header">
      <h1 className="section-title">{title}</h1>
      {desc && <p className="section-desc">{desc}</p>}
    </div>
  );
}
