"use client";

import React, { useState } from "react";
import { useFinance } from "@/lib/context/FinanceContext";
import { Category } from "@/lib/types/finance";
import { Tag, Plus, X, TrendingUp, TrendingDown } from "lucide-react";

export default function CategoriesPage() {
  const { categories, addCategory } = useFinance();

  const [activeTab, setActiveTab] = useState<"EXPENSE" | "INCOME">("EXPENSE");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [color, setColor] = useState("#38bdf8");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
            Kategori Transaksi
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Kelola kategori pemasukan dan pengeluaran Anda.
          </p>
        </div>

        <button
          onClick={() => {
            setErrorMsg(null);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-md shadow-sky-500/20 active:scale-95 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Tambah Kategori</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl w-full sm:w-max">
        <button
          onClick={() => setActiveTab("EXPENSE")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeTab === "EXPENSE"
              ? "bg-white dark:bg-slate-900 text-rose-600 shadow-sm"
              : "text-slate-600 dark:text-slate-400"
          }`}
        >
          <TrendingDown className="w-4 h-4" />
          Kategori Pengeluaran
        </button>
        <button
          onClick={() => setActiveTab("INCOME")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
            activeTab === "INCOME"
              ? "bg-white dark:bg-slate-900 text-emerald-600 shadow-sm"
              : "text-slate-600 dark:text-slate-400"
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          Kategori Pemasukan
        </button>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {filteredCategories.map((c) => (
          <div
            key={c.id}
            className="glass-card rounded-2xl p-4 shadow-sm flex items-center gap-3 border border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 transition-all"
          >
            <div
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: c.color || (activeTab === "EXPENSE" ? "#ef4444" : "#10b981") }}
            />
            <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 truncate">
              {c.name}
            </span>
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                Tambah Kategori {activeTab === "EXPENSE" ? "Pengeluaran" : "Pemasukan"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {errorMsg && (
                <div className="p-3 text-xs rounded-xl bg-rose-50 text-rose-600">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Nama Kategori
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Langganan SaaS, Kopi, Olahraga"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Warna Indikator
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-10 h-10 rounded-xl cursor-pointer border-0 bg-transparent"
                  />
                  <span className="text-xs text-slate-500">{color}</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 text-white font-semibold text-sm shadow-md hover:from-sky-500 hover:to-indigo-500 active:scale-98 transition-all"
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
