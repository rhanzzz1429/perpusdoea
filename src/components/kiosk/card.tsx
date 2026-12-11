import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type CardElementProps = HTMLAttributes<HTMLDivElement>;

export function Card({ className, ...props }: CardElementProps) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-stone-200 bg-white p-7 shadow-xl shadow-stone-200/60 sm:p-10",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: CardElementProps) {
  return (
    <div
      className={cn("mb-8 space-y-3 text-center", className)}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: CardElementProps) {
  return (
    <h1
      className={cn("text-3xl font-semibold tracking-tight sm:text-4xl", className)}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }: CardElementProps) {
  return (
    <p
      className={cn(
        "mx-auto max-w-sm text-sm leading-6 text-stone-500 sm:text-base",
        className,
      )}
      {...props}
    />
  );
}

export function CardContent({ className, ...props }: CardElementProps) {
  return <div className={cn(className)} {...props} />;
}
