import React from "react";
import { RotateCw, CheckCircle2, AlertCircle, WifiOff } from "lucide-react";

import { SyncStatus as SyncStatusType } from "@/lib/types/finance";

export interface SyncStatusProps {
  isOnline: boolean;
  syncStatus: SyncStatusType | string;
  pendingCount: number;
  lastSyncedAt?: string | null;
  onSyncNow?: () => void;
  compact?: boolean;
  className?: string;
}

export function SyncStatus({
  isOnline,
  syncStatus,
  pendingCount,
  onSyncNow,
  compact = false,
  className = "",
}: SyncStatusProps) {

  if (!isOnline) {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-sm text-xs font-medium bg-surface-muted text-text-secondary border border-border ${className}`}
        title="Sedang bekerja dalam mode offline"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-text-tertiary" />
        <span>Offline</span>
        {pendingCount > 0 && (
          <span className="text-[11px] text-text-tertiary">({pendingCount})</span>
        )}
      </div>
    );
  }

  if (syncStatus === "SYNCING") {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-sm text-xs font-medium text-accent bg-accent-soft/60 border border-accent/20 ${className}`}
      >
        <RotateCw className="w-3 h-3 animate-spin" />
        <span>Menyinkronkan…</span>
      </div>
    );
  }

  if (syncStatus === "ERROR" || syncStatus === "FAILED") {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-sm text-xs font-medium text-danger bg-danger-soft border border-danger/20 ${className}`}
      >
        <AlertCircle className="w-3.5 h-3.5" />
        <span>Gagal sinkron</span>
        {onSyncNow && (
          <button
            type="button"
            onClick={onSyncNow}
            className="underline ml-1 hover:text-text-primary"
          >
            Coba lagi
          </button>
        )}
      </div>
    );
  }

  if (syncStatus === "CONFLICT") {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-sm text-xs font-medium text-warning bg-warning-soft border border-warning/20 ${className}`}
      >
        <AlertCircle className="w-3.5 h-3.5" />
        <span>Ada konflik</span>
      </div>
    );
  }


  if (pendingCount > 0) {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-sm text-xs font-medium text-warning bg-warning-soft border border-warning/20 ${className}`}
        title={`${pendingCount} perubahan tersimpan lokal menunggu sinkronisasi`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-warning" />
        <span>{pendingCount} pending</span>
        {onSyncNow && (
          <button
            type="button"
            onClick={onSyncNow}
            className="text-[11px] underline ml-1 hover:text-text-primary"
          >
            Sinkronkan
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-sm text-xs font-medium text-income bg-income-soft border border-income/20 ${className}`}
      title="Semua data tersinkron dengan aman"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-income" />
      <span>Tersinkron</span>
    </div>
  );
}
