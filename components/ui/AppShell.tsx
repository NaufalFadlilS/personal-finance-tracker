"use client";

import React, { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { MobileBottomNav } from "./MobileBottomNav";
import { OfflineBanner } from "./OfflineBanner";
import { AddTransactionModal } from "../transactions/AddTransactionModal";
import { useFinance } from "@/lib/context/FinanceContext";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const { isOnline } = useFinance();

  return (
    <div className="flex min-h-screen bg-background text-text-primary">
      {/* Desktop Sidebar (Section 8: 240-264px) */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Topbar */}
        <Topbar onOpenAddModal={() => setIsAddModalOpen(true)} />

        {/* Offline Banner */}
        <OfflineBanner isOnline={isOnline} />

        {/* Content Body: Desktop max-width 1360px with 32px padding desktop, 24px tablet, 16px mobile */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto p-4 sm:p-6 lg:p-8 pb-24 lg:pb-12">
          {children}
        </main>

        {/* Mobile Bottom Navigation (Section 8 & 40) */}
        <MobileBottomNav />

        {/* Modal Catat Transaksi */}
        <AddTransactionModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
        />
      </div>
    </div>
  );
}
