import React, { useState } from "react";
import { WifiOff, X } from "lucide-react";

export interface OfflineBannerProps {
  isOnline: boolean;
}

export function OfflineBanner({ isOnline }: OfflineBannerProps) {
  const [isDismissed, setIsDismissed] = useState(false);

  // If online, reset dismissed state so it reappears if offline again
  React.useEffect(() => {
    if (isOnline) {
      setIsDismissed(false);
    }
  }, [isOnline]);

  if (isOnline || isDismissed) return null;

  return (
    <div className="bg-surface-muted border-b border-border px-4 py-2 text-xs text-text-secondary flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 max-w-4xl mx-auto flex-1">
        <WifiOff className="w-3.5 h-3.5 text-text-tertiary flex-shrink-0" />
        <span>
          Anda sedang offline. Perubahan tersimpan lokal dan akan disinkronkan otomatis saat kembali online.
        </span>
      </div>
      <button
        type="button"
        onClick={() => setIsDismissed(true)}
        aria-label="Tutup notifikasi offline"
        className="p-1 rounded-sm text-text-tertiary hover:text-text-primary hover:bg-border/40"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
