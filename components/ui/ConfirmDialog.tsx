import React from "react";
import { AlertCircle } from "lucide-react";

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  itemTitle?: string;
  itemSubtitle?: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDestructive?: boolean;
  isLoading?: boolean;
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  itemTitle,
  itemSubtitle,
  description,
  confirmLabel = "Hapus",
  cancelLabel = "Batal",
  isDestructive = true,
  isLoading = false,
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 animate-fade-in">
      <div className="w-full max-w-sm rounded-xl bg-surface border border-border p-5 shadow-lg space-y-4">
        <div className="flex items-start gap-3">
          {isDestructive && (
            <div className="p-2 rounded-md bg-expense-soft text-expense flex-shrink-0 mt-0.5">
              <AlertCircle className="w-5 h-5" />
            </div>
          )}
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-text-primary leading-tight">
              {title}
            </h3>
            {itemTitle && (
              <div className="py-2 px-2.5 my-2 rounded-md bg-surface-muted border border-border text-xs">
                <span className="font-semibold text-text-primary block">
                  {itemTitle}
                </span>
                {itemSubtitle && (
                  <span className="text-text-secondary block mt-0.5 tabular-nums">
                    {itemSubtitle}
                  </span>
                )}
              </div>
            )}
            <p className="text-xs text-text-secondary leading-relaxed">
              {description}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-3.5 py-1.5 text-xs font-medium rounded-md border border-border bg-surface text-text-secondary hover:text-text-primary hover:bg-surface-muted"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md text-white shadow-sm ${
              isDestructive
                ? "bg-expense hover:opacity-95"
                : "bg-accent hover:opacity-95"
            } disabled:opacity-50`}
          >
            {isLoading ? "Memproses..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
