interface PlaceholderProps {
  title: string;
  text: string;
}

/** Temporary screen until the real feature is built (see workflow.md). */
export function Placeholder({ title, text }: PlaceholderProps) {
  return (
    <section className="empty">
      <h2>{title}</h2>
      <p>{text}</p>
    </section>
  );
}
