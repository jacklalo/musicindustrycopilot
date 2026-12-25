import type { ReactElement, ReactNode } from "react";
import { Tooltip, TooltipTrigger, TooltipContent } from "./ui/tooltip";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";
import { SearchX } from "lucide-react";
export function Tip({
  text,
  children,
  side = "bottom",
}: {
  text: string;
  children: ReactElement;
  side?: "bottom" | "right" | "top" | "left";
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side={side} sideOffset={7}>
        {text}
      </TooltipContent>
    </Tooltip>
  );
}
export function Modal({
  title,
  subtitle,
  children,
  close,
  wide = false,
  dismissable = true,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  close: () => void;
  wide?: boolean;
  dismissable?: boolean;
}) {
  return (
    <Dialog
      open
      onOpenChange={(v) => {
        if (!v && dismissable) close();
      }}
    >
      <DialogContent
        onOpenAutoFocus={(e) => {
          const dialog = e.target as HTMLElement;
          if (!dialog.querySelector("input")) {
            e.preventDefault();
            dialog.focus();
          }
        }}
        showCloseButton={dismissable}
        className={wide ? "sm:max-w-2xl" : ""}
      >
        <div className="mr-7">
          <DialogTitle className="text-xl font-semibold wrap-anywhere tracking-tight">
            {title}
          </DialogTitle>
          <DialogDescription className={subtitle ? "mt-1.5 wrap-anywhere" : "sr-only"}>
            {subtitle ?? title}
          </DialogDescription>
        </div>
        {children}
      </DialogContent>
    </Dialog>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground gap-4">
      <SearchX size={22} />
      {children}
    </div>
  );
}
