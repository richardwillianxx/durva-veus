export function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 px-4 py-12 lg:py-16">
      <h1 className="text-center text-2xl font-light tracking-wide">{title}</h1>
      {children}
    </div>
  );
}
