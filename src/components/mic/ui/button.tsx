import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import * as Slot from "@radix-ui/react-slot";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:bg-destructive/60 dark:focus-visible:ring-destructive/40",
        outline:
          "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        xs: "h-6 gap-1 rounded-md px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 rounded-md px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
        "icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button };

// Actions compactes des formulaires et des fiches. La variante choisit la
// géométrie sans imposer le format des boutons de la barre de navigation.
const actionVariants = cva(
  "flex items-center disabled:cursor-default disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary enabled:active:brightness-[.96]",
  {
    variants: {
      variant: {
        primary:
          "primary min-h-[36px] justify-center gap-[7px] rounded-[999px] bg-primary px-[16px] py-[9px] font-semibold text-primary-foreground hover:brightness-[.94] enabled:hover:opacity-85",
        secondary:
          "secondary min-h-[36px] justify-center gap-[7px] rounded-[9px] border border-border bg-control px-[14px] py-[9px] hover:bg-accent",
        text: "textBtn gap-[9px] text-primary hover:text-foreground",
        list: "listBtn w-full min-h-[36px] justify-start gap-[7px] border-t border-border py-[14px] text-left hover:bg-accent [&_svg:last-child]:ml-auto",
        icon: "icon relative size-[36px] bg-card text-muted-foreground hover:text-foreground",
        round: "round size-[27px] bg-control",
      },
    },
    compoundVariants: [
      {
        variant: ["icon", "round"],
        className:
          "flex-none justify-center gap-[9px] rounded-[50%] border border-border shadow-[var(--shadow)] hover:bg-accent [&_svg]:size-[17px]",
      },
      { variant: ["primary", "secondary", "list"], className: "[&_svg]:size-[16px]" },
      {
        variant: ["primary", "secondary", "text", "list"],
        className: "text-[13px] leading-[1.35]",
      },
      { variant: ["secondary", "text", "list"], className: "font-[590]" },
    ],
  },
);

type ActionProps = React.ComponentProps<"button"> & {
  variant: NonNullable<VariantProps<typeof actionVariants>["variant"]>;
};
export function ActionButton({ className, variant, ...props }: ActionProps) {
  return (
    <button
      data-slot="action-button"
      data-variant={variant}
      className={cn(actionVariants({ variant }), className)}
      {...props}
    />
  );
}
