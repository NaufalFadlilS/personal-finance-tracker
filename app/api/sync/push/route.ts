import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { syncPushRequestSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = syncPushRequestSchema.parse(body);
    const { installationId, operations } = validated;

    const successfulIds: string[] = [];

    for (const op of operations) {
      // 1. Idempotency Check: Has this operation already been processed?
      const existingOp = await prisma.syncOperation.findUnique({
        where: { id: op.id },
      });

      if (existingOp) {
        // Idempotent: already executed, acknowledge without reapplying
        successfulIds.push(op.id);
        continue;
      }

      // 2. Execute mutation in transaction
      await prisma.$transaction(async (tx) => {
        const payload = op.payload;

        switch (op.entityType) {
          case "wallet": {
            if (op.operation === "CREATE") {
              await tx.wallet.upsert({
                where: { id: op.entityId },
                update: {
                  name: payload.name,
                  type: payload.type,
                  openingBalance: payload.openingBalance,
                  isActive: payload.isActive,
                  version: { increment: 1 },
                },
                create: {
                  id: op.entityId,
                  installationId,
                  name: payload.name,
                  type: payload.type,
                  openingBalance: payload.openingBalance ?? 0,
                  isActive: payload.isActive ?? true,
                },
              });
            } else if (op.operation === "UPDATE") {
              await tx.wallet.update({
                where: { id: op.entityId },
                data: {
                  ...payload,
                  version: { increment: 1 },
                },
              });
            } else if (op.operation === "DELETE") {
              await tx.wallet.update({
                where: { id: op.entityId },
                data: { isDeleted: true, version: { increment: 1 } },
              });
            }
            break;
          }

          case "category": {
            if (op.operation === "CREATE") {
              await tx.category.upsert({
                where: { id: op.entityId },
                update: {
                  name: payload.name,
                  type: payload.type,
                  icon: payload.icon,
                  color: payload.color,
                  isActive: payload.isActive,
                  version: { increment: 1 },
                },
                create: {
                  id: op.entityId,
                  installationId,
                  name: payload.name,
                  type: payload.type,
                  icon: payload.icon,
                  color: payload.color,
                  isActive: payload.isActive ?? true,
                },
              });
            } else if (op.operation === "UPDATE") {
              await tx.category.update({
                where: { id: op.entityId },
                data: { ...payload, version: { increment: 1 } },
              });
            } else if (op.operation === "DELETE") {
              await tx.category.update({
                where: { id: op.entityId },
                data: { isDeleted: true, version: { increment: 1 } },
              });
            }
            break;
          }

          case "transaction": {
            if (op.operation === "CREATE") {
              await tx.transaction.upsert({
                where: { id: op.entityId },
                update: {
                  walletId: payload.walletId,
                  categoryId: payload.categoryId,
                  type: payload.type,
                  amount: payload.amount,
                  transactionDate: payload.transactionDate,
                  note: payload.note,
                  version: { increment: 1 },
                },
                create: {
                  id: op.entityId,
                  installationId,
                  walletId: payload.walletId,
                  categoryId: payload.categoryId,
                  type: payload.type,
                  amount: payload.amount,
                  transactionDate: payload.transactionDate,
                  note: payload.note,
                },
              });
            } else if (op.operation === "UPDATE") {
              await tx.transaction.update({
                where: { id: op.entityId },
                data: { ...payload, version: { increment: 1 } },
              });
            } else if (op.operation === "DELETE") {
              await tx.transaction.update({
                where: { id: op.entityId },
                data: { isDeleted: true, version: { increment: 1 } },
              });
            }
            break;
          }

          case "transfer": {
            if (op.operation === "CREATE") {
              await tx.transfer.upsert({
                where: { id: op.entityId },
                update: {
                  sourceWalletId: payload.sourceWalletId,
                  destinationWalletId: payload.destinationWalletId,
                  amount: payload.amount,
                  transferDate: payload.transferDate,
                  note: payload.note,
                  version: { increment: 1 },
                },
                create: {
                  id: op.entityId,
                  installationId,
                  sourceWalletId: payload.sourceWalletId,
                  destinationWalletId: payload.destinationWalletId,
                  amount: payload.amount,
                  transferDate: payload.transferDate,
                  note: payload.note,
                },
              });
            } else if (op.operation === "UPDATE") {
              await tx.transfer.update({
                where: { id: op.entityId },
                data: { ...payload, version: { increment: 1 } },
              });
            } else if (op.operation === "DELETE") {
              await tx.transfer.update({
                where: { id: op.entityId },
                data: { isDeleted: true, version: { increment: 1 } },
              });
            }
            break;
          }

          case "budget": {
            if (op.operation === "CREATE" || op.operation === "UPDATE") {
              await tx.budget.upsert({
                where: {
                  installationId_categoryId_month_year: {
                    installationId,
                    categoryId: payload.categoryId,
                    month: payload.month,
                    year: payload.year,
                  },
                },
                update: {
                  amount: payload.amount,
                  isDeleted: false,
                  version: { increment: 1 },
                },
                create: {
                  id: op.entityId,
                  installationId,
                  categoryId: payload.categoryId,
                  month: payload.month,
                  year: payload.year,
                  amount: payload.amount,
                },
              });
            } else if (op.operation === "DELETE") {
              await tx.budget.update({
                where: { id: op.entityId },
                data: { isDeleted: true, version: { increment: 1 } },
              });
            }
            break;
          }

          case "debt": {
            if (op.operation === "CREATE") {
              await tx.debtReceivable.upsert({
                where: { id: op.entityId },
                update: {
                  type: payload.type,
                  personName: payload.personName,
                  description: payload.description,
                  originalAmount: payload.originalAmount,
                  outstandingAmount: payload.outstandingAmount,
                  dueDate: payload.dueDate,
                  status: payload.status,
                  version: { increment: 1 },
                },
                create: {
                  id: op.entityId,
                  installationId,
                  type: payload.type,
                  personName: payload.personName,
                  description: payload.description,
                  originalAmount: payload.originalAmount,
                  outstandingAmount: payload.outstandingAmount ?? payload.originalAmount,
                  dueDate: payload.dueDate,
                  status: payload.status ?? "OPEN",
                },
              });
            } else if (op.operation === "UPDATE") {
              await tx.debtReceivable.update({
                where: { id: op.entityId },
                data: { ...payload, version: { increment: 1 } },
              });
            } else if (op.operation === "DELETE") {
              await tx.debtReceivable.update({
                where: { id: op.entityId },
                data: { isDeleted: true, version: { increment: 1 } },
              });
            }
            break;
          }

          case "debt_payment": {
            if (op.operation === "CREATE") {
              await tx.debtReceivablePayment.upsert({
                where: { id: op.entityId },
                update: {
                  amount: payload.amount,
                  paymentDate: payload.paymentDate,
                  note: payload.note,
                  version: { increment: 1 },
                },
                create: {
                  id: op.entityId,
                  installationId,
                  itemId: payload.itemId,
                  walletId: payload.walletId,
                  amount: payload.amount,
                  paymentDate: payload.paymentDate,
                  note: payload.note,
                },
              });
            }
            break;
          }

          case "savings_goal": {
            if (op.operation === "CREATE") {
              await tx.savingsGoal.upsert({
                where: { id: op.entityId },
                update: {
                  name: payload.name,
                  targetAmount: payload.targetAmount,
                  currentAmount: payload.currentAmount,
                  deadline: payload.deadline,
                  status: payload.status,
                  version: { increment: 1 },
                },
                create: {
                  id: op.entityId,
                  installationId,
                  name: payload.name,
                  targetAmount: payload.targetAmount,
                  currentAmount: payload.currentAmount ?? 0,
                  deadline: payload.deadline,
                  status: payload.status ?? "ACTIVE",
                },
              });
            } else if (op.operation === "UPDATE") {
              await tx.savingsGoal.update({
                where: { id: op.entityId },
                data: { ...payload, version: { increment: 1 } },
              });
            } else if (op.operation === "DELETE") {
              await tx.savingsGoal.update({
                where: { id: op.entityId },
                data: { isDeleted: true, version: { increment: 1 } },
              });
            }
            break;
          }

          case "savings_contribution": {
            if (op.operation === "CREATE") {
              await tx.savingsGoalContribution.upsert({
                where: { id: op.entityId },
                update: {
                  amount: payload.amount,
                  contributionDate: payload.contributionDate,
                  note: payload.note,
                  version: { increment: 1 },
                },
                create: {
                  id: op.entityId,
                  installationId,
                  goalId: payload.goalId,
                  walletId: payload.walletId,
                  amount: payload.amount,
                  contributionDate: payload.contributionDate,
                  note: payload.note,
                },
              });
            }
            break;
          }
        }

        // Record operation to guarantee idempotency
        await tx.syncOperation.create({
          data: {
            id: op.id,
            installationId,
            entityType: op.entityType,
            entityId: op.entityId,
            operation: op.operation,
          },
        });
      });

      successfulIds.push(op.id);
    }

    return NextResponse.json({
      success: true,
      processedCount: successfulIds.length,
      successfulIds,
    });
  } catch (error: any) {
    console.error("POST /api/sync/push error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Gagal memproses sync push" },
      { status: 500 }
    );
  }
}
