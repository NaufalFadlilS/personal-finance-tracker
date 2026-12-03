"use client";

import React, { useState } from "react";
import { useFinance } from "@/lib/context/FinanceContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Tag, Plus, X, AlertCircle } from "lucide-react";

export default function CategoriesPage() {
  const { categories, addCategory } = useFinance();

  const [activeTab, setActiveTab] = useState<"EXPENSE" | "INCOME">("EXPENSE");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [color, setColor] = useState("#314E72");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const curatedColors = [
    "#314E72", // Accent
    "#176B4D", // Income green
    "#A33A32", // Expense red
    "#8A641A", // Warning amber
    "#4B5563", // Gray slate
    "#6B21A8", // Purple
    "#0E7490", // Cyan
    "#9A3412", // Rust
  ];

  const filteredCategories = categories.filter(
    (c) => !c.isDeleted && c.type === activeTab
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg("Nama kategori wajib diisi");
      return;
    }

    try {
      await addCategory({
        name: name.trim(),
        type: activeTab,
        color,
      });
      setIsModalOpen(false);
      setName("");
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal membuat kategori");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="Kategori Transaksi"
        description="Kelola klasifikasi pos pemasukan dan pengeluaran Anda"
        action={{
          label: "Tambah Kategori",
          icon: Plus,
          onClick: () => {
            setErrorMsg(null);
            setColor(activeTab === "EXPENSE" ? "#A33A32" : "#176B4D");
            setIsModalOpen(true);
          },
          id: "btn-add-category",
        }}
      />

      {/* Segmented control */}
      <div className="flex items-center gap-1 p-1 bg-surface-muted border border-border rounded-md w-full sm:w-max">
        <button
          type="button"
          onClick={() => setActiveTab("EXPENSE")}
          className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-all ${
            activeTab === "EXPENSE"
              ? "bg-surface text-expense font-semibold shadow-sm border border-border/80"
              : "text-text-secondary hover:text-text-primary"
          }`}
        >
          Kategori Pengeluaran ({categories.filter((c) => !c.isDeleted && c.type === "EXPENSE").length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("INCOME")}
          className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-all ${
            activeTab === "INCOME"
              ? "bg-surface text-income font-semibold shadow-sm border border-border/80"
              : "text-text-secondary hover:text-text-primary"
          }`}
        >
          Kategori Pemasukan ({categories.filter((c) => !c.isDeleted && c.type === "INCOME").length})
        </button>
      </div>

      {/* Categories Grid (Scannable, dense) */}
      <div className="bg-surface border border-border rounded-lg p-5">
        {filteredCategories.length === 0 ? (
          <EmptyState
            icon={Tag}
            title="Belum ada kategori"
            description="Tambahkan kategori agar laporan pengeluaran atau pemasukan dapat dikelompokkan dengan rapi."
            actionLabel="Tambah Kategori"
            onAction={() => setIsModalOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {filteredCategories.map((c) => (
              <div
                key={c.id}
                className="p-3 rounded-md bg-surface-muted/40 border border-border flex items-center gap-2.5 hover:bg-surface-muted transition-colors"
              >
                <span
                  className="w-2.5 h-2.5 rounded-xs flex-shrink-0"
                  style={{ backgroundColor: c.color || (activeTab === "EXPENSE" ? "#A33A32" : "#176B4D") }}
                />
                <span className="text-xs font-medium text-text-primary truncate">
                  {c.name}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 animate-fade-in">
          <div className="bg-surface border border-border w-full max-w-md rounded-xl shadow-lg p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-base font-semibold text-text-primary">
                Tambah Kategori {activeTab === "EXPENSE" ? "Pengeluaran" : "Pemasukan"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-md text-text-tertiary hover:text-text-primary hover:bg-surface-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="flex items-start gap-2 p-2.5 text-xs rounded-md bg-danger-soft border border-danger/20 text-danger">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1">
                  Nama Kategori <span className="text-expense">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Belanja, Kopi, Transportasi..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-xs sm:text-sm rounded-md border border-border bg-surface text-text-primary focus:border-accent focus:outline-none"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary uppercase tracking-wider mb-1.5">
                  Warna Indikator
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {curatedColors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-6 h-6 rounded-xs transition-transform ${
                        color === c ? "ring-2 ring-accent scale-110" : "hover:scale-105"
                      }`}
                      style={{ backgroundColor: c }}
                      title={c}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md border border-border text-text-secondary hover:text-text-primary hover:bg-surface-muted"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs sm:text-sm font-medium rounded-md bg-accent text-white hover:opacity-95 shadow-sm"
                >
                  Simpan Kategori
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
