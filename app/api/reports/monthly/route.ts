import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { calculateMonthlySummary } from "@/lib/finance/engine";
import { getCurrentMonthAndYear, getMonthDateRange } from "@/lib/dates/dates";
import { Transaction, Category } from "@/lib/types/finance";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const current = getCurrentMonthAndYear();
    const month = searchParams.get("month") ? parseInt(searchParams.get("month")!, 10) : current.month;
    const year = searchParams.get("year") ? parseInt(searchParams.get("year")!, 10) : current.year;
    const installationId = searchParams.get("installationId") || "default-installation";

    // Need current month and previous month for comparison
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;
    const { start: pStart } = getMonthDateRange(prevMonth, prevYear);
    const { end: cEnd } = getMonthDateRange(month, year);

    const [transactions, categories] = await Promise.all([
      prisma.transaction.findMany({
        where: {
          installationId,
          transactionDate: { gte: pStart, lte: cEnd },
          isDeleted: false,
        },
      }),
      prisma.category.findMany({
        where: {
          OR: [{ installationId }, { installationId: "default-installation" }],
          isDeleted: false,
        },
      }),
    ]);

    const report = calculateMonthlySummary(
      month,
      year,
      transactions as unknown as Transaction[],
      categories as unknown as Category[]
    );

    return NextResponse.json({ success: true, data: report });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Gagal memproses laporan bulanan" }, { status: 500 });
  }
}
