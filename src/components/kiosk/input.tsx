import { Input as InputPrimitive } from "@base-ui/react/input";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type InputProps = Omit<ComponentProps<typeof InputPrimitive>, "className"> & {
  className?: string;
};

export function Input({ className, ...props }: InputProps) {
  return (
    <InputPrimitive
      data-slot="input"
      className={cn(
        "h-14 w-full rounded-xl border border-stone-300 bg-white px-4 text-lg tracking-wide outline-none transition placeholder:text-stone-400 focus-visible:border-emerald-700 focus-visible:ring-4 focus-visible:ring-emerald-700/15",
        className,
      )}
      {...props}
    />
  );
}
