import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import {
  calculateFinancialSummary,
  calculateCategoryBreakdown,
} from "@/lib/finance/engine";
import { Transaction, Category } from "@/lib/types/finance";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const startDate = searchParams.get("start");
    const endDate = searchParams.get("end");
    const installationId = searchParams.get("installationId") || "default-installation";

    if (!startDate || !endDate) {
      return NextResponse.json({ success: false, error: "Parameter start dan end wajib diisi" }, { status: 400 });
    }

    const [transactions, categories, transfers] = await Promise.all([
      prisma.transaction.findMany({
        where: {
          installationId,
          transactionDate: { gte: startDate, lte: endDate },
          isDeleted: false,
        },
      }),
      prisma.category.findMany({
        where: {
          OR: [{ installationId }, { installationId: "default-installation" }],
          isDeleted: false,
        },
      }),
      prisma.transfer.findMany({
        where: {
          installationId,
          transferDate: { gte: startDate, lte: endDate },
          isDeleted: false,
        },
      }),
    ]);

    const summary = calculateFinancialSummary(transactions as unknown as Transaction[]);
    const transfersTotal = transfers.reduce((acc, tr) => acc + tr.amount, 0);

    return NextResponse.json({
      success: true,
      data: {
        startDate,
        endDate,
        income: summary.income,
        expense: summary.expense,
        netCashFlow: summary.netCashFlow,
        transfersTotal,
        expenseByCategory: calculateCategoryBreakdown(transactions as unknown as Transaction[], categories as unknown as Category[], "EXPENSE"),
        incomeByCategory: calculateCategoryBreakdown(transactions as unknown as Transaction[], categories as unknown as Category[], "INCOME"),
        transactionsCount: transactions.length,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Gagal memproses laporan kustom" }, { status: 500 });
  }
}
