import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { debtReceivableSchema } from "@/lib/validation/schemas";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const installationId = searchParams.get("installationId") || "default-installation";
    const type = searchParams.get("type");

    const where: any = {
      installationId,
      isDeleted: false,
    };
    if (type && (type === "DEBT" || type === "RECEIVABLE")) where.type = type;

    const items = await prisma.debtReceivable.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    const itemIds = items.map((i) => i.id);
    const payments = await prisma.debtReceivablePayment.findMany({
      where: {
        itemId: { in: itemIds },
        isDeleted: false,
      },
      orderBy: { paymentDate: "desc" },
    });

    return NextResponse.json({ success: true, data: { items, payments } });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Gagal mengambil data hutang/piutang" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = debtReceivableSchema.parse(body);
    const installationId = body.installationId || "default-installation";

    const item = await prisma.debtReceivable.create({
      data: {
        id: body.id || undefined,
        type: validated.type,
        personName: validated.personName,
        description: validated.description,
        originalAmount: validated.originalAmount,
        outstandingAmount: validated.originalAmount,
        dueDate: validated.dueDate,
        status: "OPEN",
        installationId,
      },
    });

    return NextResponse.json({ success: true, data: item }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.errors ? error.errors[0].message : error.message || "Gagal membuat hutang/piutang" },
      { status: 400 }
    );
  }
}
