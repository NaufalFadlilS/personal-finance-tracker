import React from "react";

export interface StatusBadgeProps {
  children: React.ReactNode;
  variant?: "income" | "expense" | "accent" | "warning" | "neutral" | "muted";
  size?: "sm" | "md";
  className?: string;
}

export function StatusBadge({
  children,
  variant = "neutral",
  size = "sm",
  className = "",
}: StatusBadgeProps) {
  let variantStyles = "bg-surface-muted text-text-secondary border-border";

  if (variant === "income") {
    variantStyles = "bg-income-soft text-income border-income/20";
  } else if (variant === "expense") {
    variantStyles = "bg-expense-soft text-expense border-expense/20";
  } else if (variant === "accent") {
    variantStyles = "bg-accent-soft text-accent border-accent/20";
  } else if (variant === "warning") {
    variantStyles = "bg-warning-soft text-warning border-warning/25";
  } else if (variant === "muted") {
    variantStyles = "bg-surface-muted text-text-tertiary border-border";
  }

  const sizeStyles =
    size === "sm"
      ? "text-[11px] px-2 py-0.5 leading-tight"
      : "text-xs px-2.5 py-1 leading-normal";

  return (
    <span
      className={`inline-flex items-center gap-1 font-medium rounded-full border ${variantStyles} ${sizeStyles} ${className}`}
    >
      {children}
    </span>
  );
}
