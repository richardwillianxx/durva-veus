export function Prose({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 lg:py-14">
      <h1 className="font-display text-5xl lg:text-6xl">{title}</h1>
      {intro && <p className="text-muted-foreground mt-3 text-lg">{intro}</p>}
      <div className="[&_td]:border-border [&_th]:border-border mt-8 flex flex-col gap-4 leading-relaxed [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-light [&_li]:ml-5 [&_li]:list-disc [&_table]:text-sm [&_td]:border [&_td]:p-2 [&_th]:border [&_th]:p-2 [&_th]:text-left">
        {children}
      </div>
    </article>
  );
}
