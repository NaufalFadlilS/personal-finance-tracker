import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { syncPullRequestSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = syncPullRequestSchema.parse(body);
    const { installationId, sinceVersion } = validated;

    const [
      wallets,
      categories,
      transactions,
      transfers,
      budgets,
      debts,
      debtPayments,
      savingsGoals,
      savingsContributions,
    ] = await Promise.all([
      prisma.wallet.findMany({
        where: {
          installationId,
          version: { gt: sinceVersion },
        },
      }),
      prisma.category.findMany({
        where: {
          OR: [{ installationId }, { installationId: "default-installation" }],
          version: { gt: sinceVersion },
        },
      }),
      prisma.transaction.findMany({
        where: {
          installationId,
          version: { gt: sinceVersion },
        },
      }),
      prisma.transfer.findMany({
        where: {
          installationId,
          version: { gt: sinceVersion },
        },
      }),
      prisma.budget.findMany({
        where: {
          installationId,
          version: { gt: sinceVersion },
        },
      }),
      prisma.debtReceivable.findMany({
        where: {
          installationId,
          version: { gt: sinceVersion },
        },
      }),
      prisma.debtReceivablePayment.findMany({
        where: {
          installationId,
          version: { gt: sinceVersion },
        },
      }),
      prisma.savingsGoal.findMany({
        where: {
          installationId,
          version: { gt: sinceVersion },
        },
      }),
      prisma.savingsGoalContribution.findMany({
        where: {
          installationId,
          version: { gt: sinceVersion },
        },
      }),
    ]);

    // Find the highest version number among fetched records
    let maxVersion = sinceVersion;
    const all = [
      ...wallets,
      ...categories,
      ...transactions,
      ...transfers,
      ...budgets,
      ...debts,
      ...debtPayments,
      ...savingsGoals,
      ...savingsContributions,
    ];
    for (const item of all) {
      if (item.version > maxVersion) {
        maxVersion = item.version;
      }
    }

    return NextResponse.json({
      success: true,
      latestVersion: maxVersion,
      entities: {
        wallets,
        categories,
        transactions,
        transfers,
        budgets,
        debts,
        debtPayments,
        savingsGoals,
        savingsContributions,
      },
    });
  } catch (error: any) {
    console.error("POST /api/sync/pull error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Gagal memproses sync pull" },
      { status: 500 }
    );
  }
}
