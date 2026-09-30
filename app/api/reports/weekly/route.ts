import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { calculateWeeklySummary } from "@/lib/finance/engine";
import { getTodayDateString, getWeekDateRange } from "@/lib/dates/dates";
import { Transaction, Category } from "@/lib/types/finance";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date") || getTodayDateString();
    const installationId = searchParams.get("installationId") || "default-installation";

    const { start, end } = getWeekDateRange(date);

    const [transactions, categories] = await Promise.all([
      prisma.transaction.findMany({
        where: {
          installationId,
          transactionDate: { gte: start, lte: end },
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

    const report = calculateWeeklySummary(
      date,
      transactions as unknown as Transaction[],
      categories as unknown as Category[]
    );

    return NextResponse.json({ success: true, data: report });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Gagal memproses laporan mingguan" }, { status: 500 });
  }
}
