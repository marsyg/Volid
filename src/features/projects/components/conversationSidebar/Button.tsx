import { Button } from "@/components/ui/button";
import { type LucideIcon } from "lucide-react";
import React from "react";

type ButtonProps = {
  onClick?: () => void;
  name: string;
  variant?: "ghost" | "default" | "outline";
  className?: string;
  Icon?: LucideIcon;
};

const CustomButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ name, variant, className, Icon, ...props }, ref) => {
    return (
      <Button
        ref={ref}
        className={`h-7 px-2 text-xs font-normal gap-1 hover:bg-accent/60 ${className ?? ''}`}
        variant={variant ?? "ghost"}
        {...props}
      >
        <span className="truncate max-w-[110px]">{name}</span>
        {Icon && <Icon className="size-3.5 shrink-0 opacity-70" />}
      </Button>
    );
  }
);

CustomButton.displayName = "CustomButton";
export default CustomButton;
