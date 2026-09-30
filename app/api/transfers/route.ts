import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { transferSchema } from "@/lib/validation/schemas";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const installationId = searchParams.get("installationId") || "default-installation";

    const transfers = await prisma.transfer.findMany({
      where: { installationId, isDeleted: false },
      orderBy: { transferDate: "desc" },
    });

    return NextResponse.json({ success: true, data: transfers });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Gagal mengambil data transfer" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = transferSchema.parse(body);
    const installationId = body.installationId || "default-installation";

    // Atomically execute transfer creation within transaction
    const transfer = await prisma.$transaction(async (tx) => {
      // Validate both wallets
      const source = await tx.wallet.findUnique({ where: { id: validated.sourceWalletId } });
      const destination = await tx.wallet.findUnique({ where: { id: validated.destinationWalletId } });

      if (!source || source.isDeleted) {
        throw new Error("Wallet sumber tidak valid");
      }
      if (!destination || destination.isDeleted) {
        throw new Error("Wallet tujuan tidak valid");
      }

      return await tx.transfer.create({
        data: {
          id: body.id || undefined,
          sourceWalletId: validated.sourceWalletId,
          destinationWalletId: validated.destinationWalletId,
          amount: validated.amount,
          transferDate: validated.transferDate,
          note: validated.note,
          installationId,
        },
      });
    });

    return NextResponse.json({ success: true, data: transfer }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.errors ? error.errors[0].message : error.message || "Gagal membuat transfer" },
      { status: 400 }
    );
  }
}
