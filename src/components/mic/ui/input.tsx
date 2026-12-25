import * as React from "react";
import { cn } from "@/lib/utils";

export const formField =
  "w-full min-w-0 rounded-[10px] border border-border bg-control px-[12px] py-[10px] text-[14px] font-[430] text-foreground placeholder:text-muted-foreground placeholder:opacity-[.83] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

function Input({
  className,
  type,
  variant = "default",
  ...props
}: React.ComponentProps<"input"> & { variant?: "default" | "form" }) {
  if (variant === "form")
    return (
      <input
        type={type}
        data-slot="form-input"
        data-variant="form"
        className={cn(formField, className)}
        {...props}
      />
    );
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none selection:bg-primary selection:text-primary-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30",
        "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
