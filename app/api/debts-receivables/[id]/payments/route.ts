import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { debtPaymentSchema } from "@/lib/validation/schemas";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const validated = debtPaymentSchema.parse({ ...body, itemId: id });
    const installationId = body.installationId || "default-installation";

    const result = await prisma.$transaction(async (tx) => {
      const item = await tx.debtReceivable.findUnique({
        where: { id },
      });

      if (!item || item.isDeleted) {
        throw new Error("Item hutang/piutang tidak ditemukan");
      }

      const wallet = await tx.wallet.findUnique({
        where: { id: validated.walletId },
      });
      if (!wallet || wallet.isDeleted) {
        throw new Error("Wallet pembayaran tidak valid");
      }

      const payment = await tx.debtReceivablePayment.create({
        data: {
          id: body.id || undefined,
          itemId: id,
          walletId: validated.walletId,
          amount: validated.amount,
          paymentDate: validated.paymentDate,
          note: validated.note,
          installationId,
        },
      });

      const newOutstanding = Math.max(0, item.outstandingAmount - validated.amount);
      const newStatus = newOutstanding === 0 ? "PAID" : "PARTIAL";

      const updatedItem = await tx.debtReceivable.update({
        where: { id },
        data: {
          outstandingAmount: newOutstanding,
          status: newStatus,
          version: { increment: 1 },
        },
      });

      return { payment, item: updatedItem };
    });

    return NextResponse.json({ success: true, data: result }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.errors ? error.errors[0].message : error.message || "Gagal mencatat pembayaran" },
      { status: 400 }
    );
  }
}
