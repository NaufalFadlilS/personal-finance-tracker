import { describe, it, expect } from "vitest";
import {
  calculateWalletBalance,
  calculateTotalBalance,
} from "../../lib/finance/engine";
import { Wallet, Transfer, Transaction } from "../../lib/types/finance";

describe("Phase 15: Financial Data Integrity & Asset Conservation Test", () => {
  it("strictly enforces: Total Balance Before Transfer === Total Balance After Transfer", () => {
    // 1. Initial State
    const bca: Wallet = {
      id: "w-bca-integrity",
      name: "BCA",
      type: "BANK",
      openingBalance: 3000000,
      isActive: true,
      createdAt: "2026-09-01T00:00:00Z",
      updatedAt: "2026-09-01T00:00:00Z",
      version: 1,
    };

    const dana: Wallet = {
      id: "w-dana-integrity",
      name: "DANA",
      type: "EWALLET",
      openingBalance: 500000,
      isActive: true,
      createdAt: "2026-09-01T00:00:00Z",
      updatedAt: "2026-09-01T00:00:00Z",
      version: 1,
    };

    const wallets = [bca, dana];

    // Compute balance before transfer
    const bcaBefore = calculateWalletBalance(bca, [], []);
    const danaBefore = calculateWalletBalance(dana, [], []);
    const totalBefore = calculateTotalBalance(wallets, [], []);

    expect(bcaBefore).toBe(3000000);
    expect(danaBefore).toBe(500000);
    expect(totalBefore).toBe(3500000);

    // 2. Perform Transfer: BCA -> DANA Rp500.000
    const transfer: Transfer = {
      id: "tr-test-integrity-1",
      sourceWalletId: bca.id,
      destinationWalletId: dana.id,
      amount: 500000,
      transferDate: "2026-09-30",
      note: "Top up DANA dari BCA",
      createdAt: "2026-09-30T00:00:00Z",
      updatedAt: "2026-09-30T00:00:00Z",
      version: 1,
    };

    const transfers = [transfer];

    // 3. Compute balances after transfer
    const bcaAfter = calculateWalletBalance(bca, [], transfers);
    const danaAfter = calculateWalletBalance(dana, [], transfers);
    const totalAfter = calculateTotalBalance(wallets, [], transfers);

    expect(bcaAfter).toBe(2500000); // 3.000.000 - 500.000
    expect(danaAfter).toBe(1000000); // 500.000 + 500.000

    // CRITICAL INVARIANT: Total assets unchanged!
    expect(totalAfter).toBe(3500000);
    expect(totalAfter).toBe(totalBefore);
  });

  it("handles chain of multiple transfers without any leak or gain", () => {
    const w1: Wallet = {
      id: "w1",
      name: "Cash",
      type: "CASH",
      openingBalance: 1000000,
      isActive: true,
      createdAt: "2026-09-01T00:00:00Z",
      updatedAt: "2026-09-01T00:00:00Z",
      version: 1,
    };
    const w2: Wallet = {
      id: "w2",
      name: "BCA",
      type: "BANK",
      openingBalance: 2000000,
      isActive: true,
      createdAt: "2026-09-01T00:00:00Z",
      updatedAt: "2026-09-01T00:00:00Z",
      version: 1,
    };
    const w3: Wallet = {
      id: "w3",
      name: "Mandiri",
      type: "BANK",
      openingBalance: 3000000,
      isActive: true,
      createdAt: "2026-09-01T00:00:00Z",
      updatedAt: "2026-09-01T00:00:00Z",
      version: 1,
    };

    const wallets = [w1, w2, w3];
    const initialTotal = calculateTotalBalance(wallets, [], []);
    expect(initialTotal).toBe(6000000);

    const transfers: Transfer[] = [
      {
        id: "tr-chain-1",
        sourceWalletId: "w1",
        destinationWalletId: "w2",
        amount: 250000,
        transferDate: "2026-09-20",
        createdAt: "2026-09-20T00:00:00Z",
        updatedAt: "2026-09-20T00:00:00Z",
        version: 1,
      },
      {
        id: "tr-chain-2",
        sourceWalletId: "w2",
        destinationWalletId: "w3",
        amount: 500000,
        transferDate: "2026-09-21",
        createdAt: "2026-09-21T00:00:00Z",
        updatedAt: "2026-09-21T00:00:00Z",
        version: 1,
      },
      {
        id: "tr-chain-3",
        sourceWalletId: "w3",
        destinationWalletId: "w1",
        amount: 1000000,
        transferDate: "2026-09-22",
        createdAt: "2026-09-22T00:00:00Z",
        updatedAt: "2026-09-22T00:00:00Z",
        version: 1,
      },
    ];

    const totalAfterTransfers = calculateTotalBalance(wallets, [], transfers);
    expect(totalAfterTransfers).toBe(initialTotal);
    expect(totalAfterTransfers).toBe(6000000);
  });
});
