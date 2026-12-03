import React from "react";

export interface TransactionTypeSwitchProps {
  value: "EXPENSE" | "INCOME" | "TRANSFER";
  onChange: (value: "EXPENSE" | "INCOME" | "TRANSFER") => void;
  showTransfer?: boolean;
  className?: string;
}

export function TransactionTypeSwitch({
  value,
  onChange,
  showTransfer = true,
  className = "",
}: TransactionTypeSwitchProps) {
  return (
    <div className={`space-y-2 ${className}`}>
      {/* Primary switcher: Pengeluaran vs Pemasukan (DESIGN Section 14) */}
      <div className="flex items-center p-1 bg-surface-muted border border-border rounded-md">
        <button
          type="button"
          id="type-switch-expense"
          onClick={() => onChange("EXPENSE")}
          className={`flex-1 py-2 text-xs sm:text-sm font-medium rounded-sm text-center transition-all ${
            value === "EXPENSE"
              ? "bg-surface text-expense font-semibold shadow-sm border border-border/80"
              : "text-text-secondary hover:text-text-primary"
          }`}
        >
          Pengeluaran
        </button>
        <button
          type="button"
          id="type-switch-income"
          onClick={() => onChange("INCOME")}
          className={`flex-1 py-2 text-xs sm:text-sm font-medium rounded-sm text-center transition-all ${
            value === "INCOME"
              ? "bg-surface text-income font-semibold shadow-sm border border-border/80"
              : "text-text-secondary hover:text-text-primary"
          }`}
        >
          Pemasukan
        </button>
      </div>

      {showTransfer && (
        <div className="text-right">
          <button
            type="button"
            id="type-switch-transfer"
            onClick={() => onChange(value === "TRANSFER" ? "EXPENSE" : "TRANSFER")}
            className={`text-xs font-medium underline-offset-4 hover:underline transition-colors ${
              value === "TRANSFER"
                ? "text-accent font-semibold underline"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {value === "TRANSFER" ? "← Kembali ke Transaksi Biasa" : "Pindah Saldo (Transfer Antar-Dompet) →"}
          </button>
        </div>
      )}
    </div>
  );
}
