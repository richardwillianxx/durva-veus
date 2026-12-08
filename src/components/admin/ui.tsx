import Link from "next/link";
import { cn } from "@/lib/utils";

export function PageTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-light">{children}</h1>
      {action}
    </div>
  );
}

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("border-border bg-surface border p-5", className)} {...props} />;
}

export function Stat({ label, value, href }: { label: string; value: React.ReactNode; href?: string }) {
  const body = (
    <Card className="flex h-full flex-col gap-1">
      <span className="text-muted-foreground text-xs tracking-[0.15em] uppercase">{label}</span>
      <span className="text-2xl font-light">{value}</span>
    </Card>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

const tone: Record<string, string> = {
  awaiting_payment: "bg-border",
  paid: "bg-accent text-white",
  ready_for_pickup: "bg-accent-strong text-white",
  label_created: "bg-accent-strong text-white",
  shipped: "bg-foreground text-background",
  delivered: "bg-surface border border-border",
  canceled: "bg-danger/10 text-danger",
  return_requested: "bg-danger text-white",
  refunded: "bg-border",
};

export function StatusBadge({ status, label }: { status: string; label: string }) {
  return (
    <span className={cn("inline-block px-2 py-0.5 text-xs whitespace-nowrap", tone[status] ?? "bg-border")}>
      {label}
    </span>
  );
}
