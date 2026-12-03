import React from "react";
import { formatIDR } from "@/lib/formatting/currency";

export interface MoneyDisplayProps {
  amount: number;
  type?: "income" | "expense" | "transfer" | "neutral" | "balance";
  size?: "display" | "title" | "body" | "caption";
  showSign?: boolean;
  showBelowZeroTag?: boolean;
  className?: string;
  id?: string;
}

export function MoneyDisplay({
  amount,
  type = "neutral",
  size = "body",
  showSign,
  showBelowZeroTag = false,
  className = "",
  id,
}: MoneyDisplayProps) {
  const isNegative = amount < 0;

  // Resolve color
  let colorClass = "text-text-primary";
  if (type === "income") {
    colorClass = "text-income";
  } else if (type === "expense") {
    colorClass = "text-expense";
  } else if (type === "balance") {
    colorClass = isNegative ? "text-expense" : "text-text-primary";
  } else if (type === "transfer") {
    colorClass = "text-text-primary";
  }

  // Resolve font size & weight based on DESIGN.md Scale
  // Display/balance: 36-44px
  // Page title: 28-32px
  // Section title: 18-20px
  // Body: 14-16px
  // Caption: 12-13px
  let sizeClass = "text-sm sm:text-base font-medium";
  if (size === "display") {
    sizeClass = "text-3xl sm:text-4xl font-semibold tracking-tight";
  } else if (size === "title") {
    sizeClass = "text-xl sm:text-2xl font-semibold tracking-tight";
  } else if (size === "caption") {
    sizeClass = "text-xs font-normal";
  }

  const shouldShowSign =
    showSign !== undefined
      ? showSign
      : type === "income" || type === "expense";

  const formatted = formatIDR(amount, {
    showSign: shouldShowSign,
    useMinusSignChar: true,
  });

  return (
    <span
      id={id}
      className={`inline-flex items-baseline gap-1.5 tabular-nums ${colorClass} ${sizeClass} ${className}`}
    >
      <span>{formatted}</span>
      {type === "balance" && isNegative && showBelowZeroTag && (
        <span className="text-[11px] font-normal px-1.5 py-0.5 rounded-sm bg-expense-soft text-expense border border-expense/20">
          Di bawah nol
        </span>
      )}
    </span>
  );
}
