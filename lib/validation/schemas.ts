import { z } from "zod";

export const walletSchema = z.object({
  name: z.string().trim().min(1, "Nama wallet wajib diisi").max(50, "Nama wallet maksimal 50 karakter"),
  type: z.enum(["CASH", "BANK", "EWALLET", "OTHER"]),
  openingBalance: z.number().int("Saldo awal harus berupa bilangan bulat").default(0),
  isActive: z.boolean().default(true),
});

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Nama kategori wajib diisi").max(50, "Nama kategori maksimal 50 karakter"),
  type: z.enum(["INCOME", "EXPENSE"]),
  icon: z.string().optional(),
  color: z.string().optional(),
  isActive: z.boolean().default(true),
});

export const transactionSchema = z.object({
  walletId: z.string().min(1, "Pilih wallet"),
  categoryId: z.string().nullable().optional(),
  type: z.enum(["INCOME", "EXPENSE"]),
  amount: z.number().int("Nominal harus berupa bilangan bulat").positive("Nominal harus lebih besar dari 0"),
  transactionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
  note: z.string().max(255, "Catatan maksimal 255 karakter").nullable().optional(),
});

export const baseTransferSchema = z.object({
  sourceWalletId: z.string().min(1, "Pilih wallet asal"),
  destinationWalletId: z.string().min(1, "Pilih wallet tujuan"),
  amount: z.number().int("Nominal harus berupa bilangan bulat").positive("Nominal transfer harus lebih besar dari 0"),
  transferDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
  note: z.string().max(255, "Catatan maksimal 255 karakter").nullable().optional(),
});

export const transferSchema = baseTransferSchema.refine(
  (data) => data.sourceWalletId !== data.destinationWalletId,
  {
    message: "Wallet asal dan wallet tujuan tidak boleh sama",
    path: ["destinationWalletId"],
  }
);

export const budgetSchema = z.object({
  categoryId: z.string().min(1, "Pilih kategori untuk budget"),
  month: z.number().int().min(1).max(12, "Bulan harus antara 1 sampai 12"),
  year: z.number().int().min(2000).max(2100, "Tahun tidak valid"),
  amount: z.number().int("Nominal budget harus berupa bilangan bulat").positive("Nominal budget harus lebih besar dari 0"),
});

export const debtReceivableSchema = z.object({
  type: z.enum(["DEBT", "RECEIVABLE"]),
  personName: z.string().trim().min(1, "Nama pihak wajib diisi"),
  description: z.string().max(255, "Deskripsi maksimal 255 karakter").nullable().optional(),
  originalAmount: z.number().int().positive("Nominal awal harus lebih besar dari 0"),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD").nullable().optional(),
});

export const debtPaymentSchema = z.object({
  itemId: z.string().min(1, "Pilih item hutang/piutang"),
  walletId: z.string().min(1, "Pilih wallet untuk transaksi pembayaran"),
  amount: z.number().int().positive("Nominal pembayaran harus lebih besar dari 0"),
  paymentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
  note: z.string().max(255).nullable().optional(),
});

export const savingsGoalSchema = z.object({
  name: z.string().trim().min(1, "Nama target tabungan wajib diisi"),
  targetAmount: z.number().int().positive("Target nominal harus lebih besar dari 0"),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD").nullable().optional(),
});

export const savingsContributionSchema = z.object({
  goalId: z.string().min(1, "Pilih target tabungan"),
  walletId: z.string().min(1, "Pilih wallet sumber tabungan"),
  amount: z.number().int().positive("Nominal tabungan harus lebih besar dari 0"),
  contributionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD"),
  note: z.string().max(255).nullable().optional(),
});

export const syncQueueItemSchema = z.object({
  id: z.string().min(1, "Operation ID wajib ada"),
  entityType: z.enum([
    "wallet",
    "category",
    "transaction",
    "transfer",
    "budget",
    "debt",
    "debt_payment",
    "savings_goal",
    "savings_contribution",
  ]),
  entityId: z.string().min(1),
  operation: z.enum(["CREATE", "UPDATE", "DELETE"]),
  payload: z.any(),
  localVersion: z.number().int(),
});

export const syncPushRequestSchema = z.object({
  installationId: z.string().min(1, "Installation ID wajib ada"),
  operations: z.array(syncQueueItemSchema),
});

export const syncPullRequestSchema = z.object({
  installationId: z.string().min(1, "Installation ID wajib ada"),
  sinceVersion: z.number().int().default(0),
});
