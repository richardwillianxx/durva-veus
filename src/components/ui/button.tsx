import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-7 text-[0.8rem] tracking-[0.18em] uppercase transition-[background-color,color,border-color,transform] duration-300 ease-(--ease-soft) disabled:pointer-events-none disabled:opacity-50 motion-safe:hover:-translate-y-0.5",
  {
    variants: {
      variant: {
        primary: "bg-foreground text-background hover:bg-black",
        outline: "border border-border bg-transparent text-foreground hover:border-foreground",
        ghost:
          "bg-transparent text-foreground normal-case tracking-normal hover:bg-muted motion-safe:hover:translate-y-0",
        danger:
          "bg-transparent text-danger normal-case tracking-normal underline motion-safe:hover:translate-y-0",
      },
      size: { md: "h-12", lg: "h-14 text-[0.8rem] tracking-[0.22em]", icon: "size-11 px-0" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
