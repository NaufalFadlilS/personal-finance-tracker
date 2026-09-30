import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { savingsContributionSchema } from "@/lib/validation/schemas";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const validated = savingsContributionSchema.parse({ ...body, goalId: id });
    const installationId = body.installationId || "default-installation";

    const result = await prisma.$transaction(async (tx) => {
      const goal = await tx.savingsGoal.findUnique({
        where: { id },
      });

      if (!goal || goal.isDeleted) {
        throw new Error("Target tabungan tidak ditemukan");
      }

      const wallet = await tx.wallet.findUnique({
        where: { id: validated.walletId },
      });
      if (!wallet || wallet.isDeleted) {
        throw new Error("Wallet sumber tabungan tidak valid");
      }

      const contribution = await tx.savingsGoalContribution.create({
        data: {
          id: body.id || undefined,
          goalId: id,
          walletId: validated.walletId,
          amount: validated.amount,
          contributionDate: validated.contributionDate,
          note: validated.note,
          installationId,
        },
      });

      const newCurrentAmount = goal.currentAmount + validated.amount;
      const newStatus = newCurrentAmount >= goal.targetAmount ? "COMPLETED" : goal.status;

      const updatedGoal = await tx.savingsGoal.update({
        where: { id },
        data: {
          currentAmount: newCurrentAmount,
          status: newStatus,
          version: { increment: 1 },
        },
      });

      return { contribution, goal: updatedGoal };
    });

    return NextResponse.json({ success: true, data: result }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.errors ? error.errors[0].message : error.message || "Gagal mencatat tabungan" },
      { status: 400 }
    );
  }
}
