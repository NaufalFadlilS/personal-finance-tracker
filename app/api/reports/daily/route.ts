import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { calculateDailySummary } from "@/lib/finance/engine";
import { getTodayDateString } from "@/lib/dates/dates";
import { Transaction, Category, Transfer } from "@/lib/types/finance";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date") || getTodayDateString();
    const installationId = searchParams.get("installationId") || "default-installation";

    const [transactions, categories, transfers] = await Promise.all([
      prisma.transaction.findMany({
        where: { installationId, transactionDate: date, isDeleted: false },
      }),
      prisma.category.findMany({
        where: {
          OR: [{ installationId }, { installationId: "default-installation" }],
          isDeleted: false,
        },
      }),
      prisma.transfer.findMany({
        where: { installationId, transferDate: date, isDeleted: false },
      }),
    ]);

    const report = calculateDailySummary(
      date,
      transactions as unknown as Transaction[],
      categories as unknown as Category[],
      transfers as unknown as Transfer[]
    );

    return NextResponse.json({ success: true, data: report });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Gagal memproses laporan harian" }, { status: 500 });
  }
}
