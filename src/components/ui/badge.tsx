import * as React from "react";
import { cn } from "@/lib/utils";

export function Badge({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={cn("inline-block rounded-full px-3 py-1 text-xs tracking-wide", className)} {...props} />
  );
}

export function SectionTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h2 className={cn("text-[0.8rem] font-medium tracking-[0.25em] uppercase", className)} {...props} />;
}
