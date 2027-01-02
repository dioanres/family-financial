import { describe, it, expect, vi, beforeEach } from "vitest";

const { accountFindMany, goldFindFirst } = vi.hoisted(() => ({
  accountFindMany: vi.fn(),
  goldFindFirst: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: { savingsAccount: { findMany: accountFindMany }, goldPrice: { findFirst: goldFindFirst } },
}));

import { getSavingsSummary } from "./savings-summary";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("getSavingsSummary", () => {
  it("memfilter akun keluarga dengan familyId dan isPersonal false", async () => {
    accountFindMany.mockResolvedValue([]);
    goldFindFirst.mockResolvedValue(null);
    await getSavingsSummary({ familyId: "fam-1" });
    expect(accountFindMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { familyId: "fam-1", isPersonal: false },
    }));
  });

  it("memfilter akun pribadi dengan userId dan isPersonal true", async () => {
    accountFindMany.mockResolvedValue([]);
    goldFindFirst.mockResolvedValue(null);
    await getSavingsSummary({ userId: "user-1" });
    expect(accountFindMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { userId: "user-1", isPersonal: true },
    }));
  });

  it("tanpa akun: hasAccounts false dan total nol", async () => {
    accountFindMany.mockResolvedValue([]);
    goldFindFirst.mockResolvedValue(null);
    const r = await getSavingsSummary({ userId: "user-1" });
    expect(r.hasAccounts).toBe(false);
    expect(r.total).toBe(0);
  });

  it("emas tanpa harga: total hanya kas dan goldPriceMissing true", async () => {
    accountFindMany.mockResolvedValue([
      { kind: "CASH", entries: [{ type: "DEPOSIT", amount: 1000000 }] },
      { kind: "GOLD", entries: [{ type: "DEPOSIT", amount: 2 }] },
    ]);
    goldFindFirst.mockResolvedValue(null);
    const r = await getSavingsSummary({ familyId: "fam-1" });
    expect(r.hasAccounts).toBe(true);
    expect(r.goldGrams).toBe(2);
    expect(r.goldPriceMissing).toBe(true);
    expect(r.total).toBe(1000000);
  });

  it("mengambil harga dengan tanggal terbaru", async () => {
    accountFindMany.mockResolvedValue([]);
    goldFindFirst.mockResolvedValue(null);
    await getSavingsSummary({ userId: "user-1" });
    expect(goldFindFirst).toHaveBeenCalledWith({ orderBy: { date: "desc" } });
  });
});
