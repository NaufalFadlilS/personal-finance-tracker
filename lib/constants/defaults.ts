import { Category, Wallet } from "../types/finance";

export const DEFAULT_INCOME_CATEGORIES: Omit<Category, "createdAt" | "updatedAt" | "version">[] = [
  { id: "cat-inc-salary", name: "Gaji", type: "INCOME", icon: "Briefcase", color: "#10b981", isActive: true },
  { id: "cat-inc-freelance", name: "Freelance", type: "INCOME", icon: "Laptop", color: "#06b6d4", isActive: true },
  { id: "cat-inc-bonus", name: "Bonus", type: "INCOME", icon: "Gift", color: "#8b5cf6", isActive: true },
  { id: "cat-inc-sales", name: "Penjualan", type: "INCOME", icon: "TrendingUp", color: "#f59e0b", isActive: true },
  { id: "cat-inc-investment", name: "Investasi", type: "INCOME", icon: "PieChart", color: "#14b8a6", isActive: true },
  { id: "cat-inc-gift", name: "Hadiah", type: "INCOME", icon: "Heart", color: "#ec4899", isActive: true },
  { id: "cat-inc-other", name: "Pemasukan Lainnya", type: "INCOME", icon: "PlusCircle", color: "#6b7280", isActive: true },
];

export const DEFAULT_EXPENSE_CATEGORIES: Omit<Category, "createdAt" | "updatedAt" | "version">[] = [
  { id: "cat-exp-food", name: "Makanan & Minuman", type: "EXPENSE", icon: "Utensils", color: "#ef4444", isActive: true },
  { id: "cat-exp-trans", name: "Transportasi", type: "EXPENSE", icon: "Car", color: "#f97316", isActive: true },
  { id: "cat-exp-shop", name: "Belanja", type: "EXPENSE", icon: "ShoppingBag", color: "#ec4899", isActive: true },
  { id: "cat-exp-ent", name: "Hiburan", type: "EXPENSE", icon: "Film", color: "#8b5cf6", isActive: true },
  { id: "cat-exp-edu", name: "Pendidikan", type: "EXPENSE", icon: "BookOpen", color: "#3b82f6", isActive: true },
  { id: "cat-exp-health", name: "Kesehatan", type: "EXPENSE", icon: "Activity", color: "#10b981", isActive: true },
  { id: "cat-exp-bills", name: "Tagihan", type: "EXPENSE", icon: "FileText", color: "#eab308", isActive: true },
  { id: "cat-exp-net", name: "Internet & Pulsa", type: "EXPENSE", icon: "Wifi", color: "#06b6d4", isActive: true },
  { id: "cat-exp-house", name: "Tempat Tinggal", type: "EXPENSE", icon: "Home", color: "#6366f1", isActive: true },
  { id: "cat-exp-hh", name: "Kebutuhan Rumah", type: "EXPENSE", icon: "Coffee", color: "#d946ef", isActive: true },
  { id: "cat-exp-other", name: "Pengeluaran Lainnya", type: "EXPENSE", icon: "MoreHorizontal", color: "#6b7280", isActive: true },
];

export const DEFAULT_WALLETS: Omit<Wallet, "createdAt" | "updatedAt" | "version">[] = [
  { id: "w-cash-default", name: "Tunai / Cash", type: "CASH", openingBalance: 0, isActive: true },
  { id: "w-bank-bca", name: "Rekening BCA", type: "BANK", openingBalance: 0, isActive: true },
  { id: "w-ewallet-gopay", name: "GoPay / DANA", type: "EWALLET", openingBalance: 0, isActive: true },
];
