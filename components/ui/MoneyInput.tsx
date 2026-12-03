import React from "react";
import { formatIDR, parseIDRInput } from "@/lib/formatting/currency";

export interface MoneyInputProps {
  value: string | number;
  onChange: (value: string, numericValue: number) => void;
  label?: string;
  placeholder?: string;
  error?: string | null;
  autoFocus?: boolean;
  id?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

export function MoneyInput({
  value,
  onChange,
  label = "Nominal",
  placeholder = "0",
  error,
  autoFocus = false,
  id = "input-nominal",
  name = "amount",
  disabled = false,
  required = true,
  className = "",
}: MoneyInputProps) {
  // Format formatted display value with "Rp "
  const rawNum = typeof value === "number" ? value : parseIDRInput(value);
  const displayValue = rawNum > 0 ? formatIDR(rawNum) : value === "" ? "" : "Rp ";

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const num = parseIDRInput(val);
    onChange(num > 0 ? num.toString() : "", num);
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-medium text-text-secondary uppercase tracking-wider"
        >
          {label} {required && <span className="text-expense">*</span>}
        </label>
      )}

      <div className="relative">
        <input
          id={id}
          name={name}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoFocus={autoFocus}
          disabled={disabled}
          value={displayValue}
          onChange={handleInputChange}
          placeholder={placeholder ? `Rp ${placeholder}` : "Rp 0"}
          className={`w-full px-3.5 py-3 text-2xl sm:text-3xl font-semibold tabular-nums text-text-primary bg-surface border rounded-md shadow-sm outline-none transition-colors ${
            error
              ? "border-danger focus:border-danger focus:ring-1 focus:ring-danger"
              : "border-border focus:border-accent focus:ring-1 focus:ring-accent"
          } ${disabled ? "opacity-60 cursor-not-allowed bg-surface-muted" : ""}`}
        />
      </div>

      {error && (
        <p className="text-xs text-danger font-medium mt-1">{error}</p>
      )}
    </div>
  );
}
