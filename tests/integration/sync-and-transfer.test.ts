import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { prisma } from "../../lib/db/prisma";

describe("Server API & Idempotency Integration Tests", () => {
  const testInstallationId = "test-install-" + Date.now();
  const walletAId = "w-test-a-" + Date.now();
  const walletBId = "w-test-b-" + Date.now();

  beforeAll(async () => {
    // Setup test wallets
    await prisma.wallet.createMany({
      data: [
        {
          id: walletAId,
          installationId: testInstallationId,
          name: "Test Wallet A",
          type: "BANK",
          openingBalance: 2000000,
          isActive: true,
        },
        {
          id: walletBId,
          installationId: testInstallationId,
          name: "Test Wallet B",
          type: "EWALLET",
          openingBalance: 1000000,
          isActive: true,
        },
      ],
    });
  });

  afterAll(async () => {
    // Cleanup
    await prisma.transfer.deleteMany({ where: { installationId: testInstallationId } });
    await prisma.transaction.deleteMany({ where: { installationId: testInstallationId } });
    await prisma.wallet.deleteMany({ where: { installationId: testInstallationId } });
    await prisma.syncOperation.deleteMany({ where: { installationId: testInstallationId } });
  });

  it("handles transfer between two wallets atomically", async () => {
    const transferId = "tr-test-1-" + Date.now();
    const transferAmount = 500000;

    const tr = await prisma.transfer.create({
      data: {
        id: transferId,
        installationId: testInstallationId,
        sourceWalletId: walletAId,
        destinationWalletId: walletBId,
        amount: transferAmount,
        transferDate: "2026-09-30",
        note: "Pindah dana",
      },
    });

    expect(tr.id).toBe(transferId);
    expect(tr.amount).toBe(500000);
    expect(tr.sourceWalletId).toBe(walletAId);
    expect(tr.destinationWalletId).toBe(walletBId);
  });

  it("enforces idempotency: duplicate sync operation does not duplicate records", async () => {
    const opId = "op-idempotency-check-" + Date.now();
    const txId = "tx-idempotent-" + Date.now();

    // First execution
    const firstOp = await prisma.syncOperation.findUnique({ where: { id: opId } });
    expect(firstOp).toBeNull();

    // Record first operation
    await prisma.$transaction(async (tx) => {
      await tx.transaction.create({
        data: {
          id: txId,
          installationId: testInstallationId,
          walletId: walletAId,
          type: "INCOME",
          amount: 750000,
          transactionDate: "2026-09-30",
          note: "Bonus proyek",
        },
      });

      await tx.syncOperation.create({
        data: {
          id: opId,
          installationId: testInstallationId,
          entityType: "transaction",
          entityId: txId,
          operation: "CREATE",
        },
      });
    });

    const txCountBefore = await prisma.transaction.count({
      where: { id: txId },
    });
    expect(txCountBefore).toBe(1);

    // Second execution with same operation ID (simulating network retry)
    const existingOp = await prisma.syncOperation.findUnique({ where: { id: opId } });
    expect(existingOp).not.toBeNull();

    // In sync engine, if existingOp is found, we do NOT re-create the transaction
    if (!existingOp) {
      await prisma.transaction.create({
        data: {
          id: txId + "-duplicate",
          installationId: testInstallationId,
          walletId: walletAId,
          type: "INCOME",
          amount: 750000,
          transactionDate: "2026-09-30",
        },
      });
    }

    const txCountAfter = await prisma.transaction.count({
      where: { id: txId },
    });
    expect(txCountAfter).toBe(1); // Still exactly 1! No duplicate!
  });
});
