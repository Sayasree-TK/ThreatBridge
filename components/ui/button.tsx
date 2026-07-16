import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "destructive";
  size?: "sm" | "md" | "lg" | "icon";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50 disabled:pointer-events-none",
          variant === "default"   && "bg-blue-600 hover:bg-blue-500 text-white",
          variant === "outline"   && "border border-white/10 text-slate-200 hover:bg-white/5 bg-transparent",
          variant === "ghost"     && "text-slate-300 hover:bg-white/5 bg-transparent",
          variant === "destructive" && "bg-red-600 hover:bg-red-500 text-white",
          size === "sm"   && "text-xs px-3 py-1.5",
          size === "md"   && "text-sm px-4 py-2",
          size === "lg"   && "text-base px-5 py-2.5",
          size === "icon" && "p-2 w-8 h-8",
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
