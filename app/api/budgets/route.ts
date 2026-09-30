import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { budgetSchema } from "@/lib/validation/schemas";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const installationId = searchParams.get("installationId") || "default-installation";
    const month = searchParams.get("month") ? parseInt(searchParams.get("month")!, 10) : undefined;
    const year = searchParams.get("year") ? parseInt(searchParams.get("year")!, 10) : undefined;

    const where: any = {
      installationId,
      isDeleted: false,
    };
    if (month) where.month = month;
    if (year) where.year = year;

    const budgets = await prisma.budget.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: budgets });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Gagal mengambil data budget" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = budgetSchema.parse(body);
    const installationId = body.installationId || "default-installation";

    // Upsert budget for category + month + year
    const budget = await prisma.budget.upsert({
      where: {
        installationId_categoryId_month_year: {
          installationId,
          categoryId: validated.categoryId,
          month: validated.month,
          year: validated.year,
        },
      },
      update: {
        amount: validated.amount,
        isDeleted: false,
        version: { increment: 1 },
      },
      create: {
        id: body.id || undefined,
        installationId,
        categoryId: validated.categoryId,
        month: validated.month,
        year: validated.year,
        amount: validated.amount,
      },
    });

    return NextResponse.json({ success: true, data: budget }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.errors ? error.errors[0].message : error.message || "Gagal membuat budget" },
      { status: 400 }
    );
  }
}
