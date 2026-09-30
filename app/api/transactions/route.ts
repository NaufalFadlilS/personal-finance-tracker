import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { transactionSchema } from "@/lib/validation/schemas";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const installationId = searchParams.get("installationId") || "default-installation";
    const walletId = searchParams.get("walletId");
    const categoryId = searchParams.get("categoryId");
    const type = searchParams.get("type");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const search = searchParams.get("search");
    const sortOrder = searchParams.get("sortOrder") === "asc" ? "asc" : "desc";

    const where: any = {
      installationId,
      isDeleted: false,
    };

    if (walletId) where.walletId = walletId;
    if (categoryId) where.categoryId = categoryId;
    if (type && (type === "INCOME" || type === "EXPENSE")) where.type = type;

    if (startDate && endDate) {
      where.transactionDate = { gte: startDate, lte: endDate };
    } else if (startDate) {
      where.transactionDate = { gte: startDate };
    } else if (endDate) {
      where.transactionDate = { lte: endDate };
    }

    if (search) {
      where.note = { contains: search };
    }

    const transactions = await prisma.transaction.findMany({
      where,
      orderBy: { transactionDate: sortOrder },
    });

    return NextResponse.json({ success: true, data: transactions });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Gagal mengambil transaksi" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = transactionSchema.parse(body);
    const installationId = body.installationId || "default-installation";

    // Verify wallet exists
    const wallet = await prisma.wallet.findUnique({
      where: { id: validated.walletId },
    });
    if (!wallet || wallet.isDeleted) {
      return NextResponse.json({ success: false, error: "Wallet tidak valid" }, { status: 400 });
    }

    const transaction = await prisma.transaction.create({
      data: {
        id: body.id || undefined,
        walletId: validated.walletId,
        categoryId: validated.categoryId,
        type: validated.type,
        amount: validated.amount,
        transactionDate: validated.transactionDate,
        note: validated.note,
        installationId,
      },
    });

    return NextResponse.json({ success: true, data: transaction }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.errors ? error.errors[0].message : error.message || "Gagal membuat transaksi" },
      { status: 400 }
    );
  }
}
