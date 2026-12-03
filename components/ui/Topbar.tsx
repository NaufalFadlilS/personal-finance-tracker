"use client";

import React from "react";
import Link from "next/link";
import { useFinance } from "@/lib/context/FinanceContext";
import { formatDisplayDate, getTodayDateString } from "@/lib/dates/dates";
import { SyncStatus } from "./SyncStatus";
import { Plus, RotateCw } from "lucide-react";

export interface TopbarProps {
  onOpenAddModal: () => void;
}

export function Topbar({ onOpenAddModal }: TopbarProps) {
  const { isOnline, syncStatus, pendingCount, triggerSync } = useFinance();
  const today = getTodayDateString();
  const formattedToday = formatDisplayDate(today);

  return (
    <header className="h-16 bg-surface border-b border-border px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-20">
      {/* Left: Mobile Wordmark / Desktop Date Context */}
      <div className="flex items-center gap-3">
        {/* Mobile Wordmark */}
        <Link href="/" className="lg:hidden flex items-baseline gap-1.5">
          <span className="font-extrabold text-base tracking-widest text-text-primary">
            FINTRACK
          </span>
          <span className="text-[9px] uppercase font-semibold text-text-tertiary">
            Offline
          </span>
        </Link>

        {/* Desktop Date context */}
        <div className="hidden lg:flex items-center gap-2 text-xs text-text-secondary">
          <span className="w-1.5 h-1.5 rounded-full bg-border-strong" />
          <span>{formattedToday}</span>
        </div>
      </div>

      {/* Right: Sync Status & Primary Action */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Sync Status Badge (Desktop + Mobile) */}
        <SyncStatus
          isOnline={isOnline}
          syncStatus={syncStatus}
          pendingCount={pendingCount}
          onSyncNow={triggerSync}
        />

        {/* Manual Sync Icon (Compact) */}
        <button
          type="button"
          onClick={triggerSync}
          disabled={syncStatus === "SYNCING" || !isOnline}
          title="Sinkronkan data manual"
          className="p-1.5 rounded-md text-text-secondary hover:text-text-primary hover:bg-surface-muted border border-border disabled:opacity-40"
        >
          <RotateCw
            className={`w-3.5 h-3.5 ${
              syncStatus === "SYNCING" ? "animate-spin text-accent" : ""
            }`}
          />
        </button>

        {/* Primary Action Button (DESIGN.md Section 1.2: One primary action per context) */}
        <button
          type="button"
          id="btn-add-transaction-topbar"
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs sm:text-sm font-medium rounded-md bg-accent text-white hover:opacity-95 shadow-sm active:scale-[0.99]"
        >
          <Plus className="w-4 h-4 stroke-[2]" />
          <span>Catat Transaksi</span>
        </button>
      </div>
    </header>
  );
}
