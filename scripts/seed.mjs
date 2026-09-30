import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DEFAULT_INCOME_CATEGORIES = [
  { id: "cat-inc-salary", name: "Gaji", type: "INCOME", icon: "Briefcase", color: "#10b981", isActive: true },
  { id: "cat-inc-freelance", name: "Freelance", type: "INCOME", icon: "Laptop", color: "#06b6d4", isActive: true },
  { id: "cat-inc-bonus", name: "Bonus", type: "INCOME", icon: "Gift", color: "#8b5cf6", isActive: true },
  { id: "cat-inc-sales", name: "Penjualan", type: "INCOME", icon: "TrendingUp", color: "#f59e0b", isActive: true },
  { id: "cat-inc-investment", name: "Investasi", type: "INCOME", icon: "PieChart", color: "#14b8a6", isActive: true },
  { id: "cat-inc-gift", name: "Hadiah", type: "INCOME", icon: "Heart", color: "#ec4899", isActive: true },
  { id: "cat-inc-other", name: "Pemasukan Lainnya", type: "INCOME", icon: "PlusCircle", color: "#6b7280", isActive: true },
];

const DEFAULT_EXPENSE_CATEGORIES = [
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

const DEFAULT_WALLETS = [
  { id: "w-cash-default", name: "Tunai / Cash", type: "CASH", openingBalance: 500000, isActive: true },
  { id: "w-bank-bca", name: "Rekening BCA", type: "BANK", openingBalance: 2500000, isActive: true },
  { id: "w-ewallet-gopay", name: "GoPay / DANA", type: "EWALLET", openingBalance: 1250000, isActive: true },
];

async function main() {
  console.log("Seeding default categories...");
  for (const cat of [...DEFAULT_INCOME_CATEGORIES, ...DEFAULT_EXPENSE_CATEGORIES]) {
    await prisma.category.upsert({
      where: { id: cat.id },
      update: {},
      create: {
        id: cat.id,
        name: cat.name,
        type: cat.type,
        icon: cat.icon,
        color: cat.color,
        isActive: cat.isActive,
      },
    });
  }

  console.log("Seeding default wallets...");
  for (const w of DEFAULT_WALLETS) {
    await prisma.wallet.upsert({
      where: { id: w.id },
      update: {},
      create: {
        id: w.id,
        name: w.name,
        type: w.type,
        openingBalance: w.openingBalance,
        isActive: w.isActive,
      },
    });
  }

  console.log("Database seeded successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
