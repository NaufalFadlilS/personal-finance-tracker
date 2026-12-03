import React from "react";
import { LucideIcon } from "lucide-react";

export interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: LucideIcon;
  className?: string;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon: Icon,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`py-12 px-4 text-center border border-dashed border-border rounded-lg bg-surface/50 ${className}`}
    >
      {Icon && (
        <div className="w-10 h-10 mx-auto mb-3 rounded-md bg-surface-muted border border-border flex items-center justify-center text-text-tertiary">
          <Icon className="w-5 h-5 stroke-[1.5]" />
        </div>
      )}
      <h3 className="text-sm sm:text-base font-semibold text-text-primary">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-text-secondary max-w-sm mx-auto mt-1 mb-4 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-medium rounded-md bg-accent text-white hover:opacity-95 shadow-sm active:scale-[0.99]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
