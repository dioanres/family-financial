import { describe, it, expect, vi, beforeEach } from "vitest";

const { getServerSession, getUserAndFamilyId, savingsAccount, savingsEntry, goldPrice } = vi.hoisted(() => ({
  getServerSession: vi.fn(),
  getUserAndFamilyId: vi.fn(),
  savingsAccount: { findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn(), delete: vi.fn() },
  savingsEntry: { create: vi.fn(), findMany: vi.fn() },
  goldPrice: { findFirst: vi.fn() },
}));

vi.mock("next-auth", () => ({ getServerSession }));
vi.mock("@/lib/auth", () => ({ authOptions: {} }));
vi.mock("@/lib/family", () => ({ getUserAndFamilyId }));
vi.mock("@/lib/prisma", () => ({ prisma: { savingsAccount, savingsEntry, goldPrice } }));

import { GET as listEntries, POST as postEntry } from "./[id]/entries/route";
import { DELETE as deleteAccount } from "./[id]/route";
import { GET as getGoldPrice } from "../gold-price/route";
import { GET as listSavings, POST as createSavings } from "./route";

const ctx = { params: { id: "acc-1" } };

function jsonReq(url: string, method: string, body?: unknown) {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  getServerSession.mockResolvedValue({ user: { email: "ayah@example.com" } });
  getUserAndFamilyId.mockResolvedValue({ userId: "user-1", familyId: "fam-1" });
});

const ownCashAccount = {
  id: "acc-1", kind: "CASH", isPersonal: true, userId: "user-1", familyId: null,
  entries: [{ type: "DEPOSIT", amount: 300000 }],
};

describe("GET /api/gold-price", () => {
  it("memakai harga dengan tanggal terbaru", async () => {
    goldPrice.findFirst.mockResolvedValue({ pricePerGram: 2143000, date: new Date("2027-01-02") });
    const res = await getGoldPrice();
    expect(goldPrice.findFirst).toHaveBeenCalledWith({ orderBy: { date: "desc" } });
    const body = await res.json();
    expect(body.price.pricePerGram).toBe(2143000);
  });
});

describe("GET /api/savings/[id]/entries", () => {
  it("mengembalikan catatan akun dengan yang terbaru lebih dulu", async () => {
    savingsAccount.findUnique.mockResolvedValue(ownCashAccount);
    const entries = [{ id: "e2", type: "WITHDRAW", amount: 50000, date: new Date("2027-01-02"), note: null }];
    savingsEntry.findMany.mockResolvedValue(entries);
    const res = await listEntries(new Request("http://x/api/savings/acc-1/entries"), ctx);
    expect(savingsEntry.findMany).toHaveBeenCalledWith({ where: { accountId: "acc-1" }, orderBy: { date: "desc" } });
    const body = await res.json();
    expect(body.entries).toHaveLength(1);
    expect(body.entries[0].id).toBe("e2");
  });

  it("akun milik keluarga lain ditolak dengan 403 dan catatannya tidak dibaca", async () => {
    savingsAccount.findUnique.mockResolvedValue({ ...ownCashAccount, isPersonal: false, userId: null, familyId: "fam-lain" });
    const res = await listEntries(new Request("http://x/api/savings/acc-1/entries"), ctx);
    expect(res.status).toBe(403);
    expect(savingsEntry.findMany).not.toHaveBeenCalled();
  });

  it("akun yang tidak ada mengembalikan 404", async () => {
    savingsAccount.findUnique.mockResolvedValue(null);
    const res = await listEntries(new Request("http://x/api/savings/acc-1/entries"), ctx);
    expect(res.status).toBe(404);
  });
});

describe("POST /api/savings/[id]/entries", () => {
  it("setoran yang valid tersimpan", async () => {
    savingsAccount.findUnique.mockResolvedValue(ownCashAccount);
    savingsEntry.create.mockResolvedValue({ id: "e1" });
    const res = await postEntry(jsonReq("http://x/api/savings/acc-1/entries", "POST", { type: "DEPOSIT", amount: 100000 }), ctx);
    expect(res.status).toBe(201);
    expect(savingsEntry.create).toHaveBeenCalledTimes(1);
  });

  it("menolak penarikan lebih besar dari saldo dan tidak menyimpan entry", async () => {
    savingsAccount.findUnique.mockResolvedValue(ownCashAccount);
    const res = await postEntry(jsonReq("http://x/api/savings/acc-1/entries", "POST", { type: "WITHDRAW", amount: 500000 }), ctx);
    expect(res.status).toBe(400);
    expect(savingsEntry.create).not.toHaveBeenCalled();
  });

  it.each([0, -5, "abc"])("menolak jumlah %s", async (amount) => {
    savingsAccount.findUnique.mockResolvedValue(ownCashAccount);
    const res = await postEntry(jsonReq("http://x/api/savings/acc-1/entries", "POST", { type: "DEPOSIT", amount }), ctx);
    expect(res.status).toBe(400);
    expect(savingsEntry.create).not.toHaveBeenCalled();
  });

  it("menolak akun pribadi milik pengguna lain dengan 403", async () => {
    savingsAccount.findUnique.mockResolvedValue({ ...ownCashAccount, userId: "user-2" });
    const res = await postEntry(jsonReq("http://x/api/savings/acc-1/entries", "POST", { type: "DEPOSIT", amount: 100000 }), ctx);
    expect(res.status).toBe(403);
    expect(savingsEntry.create).not.toHaveBeenCalled();
  });

  it.each([
    { gramPerUnit: undefined, qty: 2 },
    { gramPerUnit: 0, qty: 2 },
    { gramPerUnit: 1, qty: 0 },
    { gramPerUnit: 1, qty: 1.5 },
  ])("menolak catatan emas dengan gram $gramPerUnit dan qty $qty yang tidak valid", async ({ gramPerUnit, qty }) => {
    savingsAccount.findUnique.mockResolvedValue({ ...ownCashAccount, kind: "GOLD" });
    const res = await postEntry(jsonReq("http://x/api/savings/acc-1/entries", "POST", { type: "DEPOSIT", gramPerUnit, qty }), ctx);
    expect(res.status).toBe(400);
    expect(savingsEntry.create).not.toHaveBeenCalled();
  });

  it("catatan emas menyimpan total gram = gram per unit x qty", async () => {
    savingsAccount.findUnique.mockResolvedValue({ ...ownCashAccount, kind: "GOLD" });
    savingsEntry.create.mockResolvedValue({ id: "e1" });
    const res = await postEntry(jsonReq("http://x/api/savings/acc-1/entries", "POST", { type: "DEPOSIT", gramPerUnit: 1, qty: 2 }), ctx);
    expect(res.status).toBe(201);
    expect(savingsEntry.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ amount: 2, gramPerUnit: 1, qty: 2 }),
    }));
  });

  it("catatan uang tidak menyimpan gram per unit maupun qty", async () => {
    savingsAccount.findUnique.mockResolvedValue(ownCashAccount);
    savingsEntry.create.mockResolvedValue({ id: "e1" });
    await postEntry(jsonReq("http://x/api/savings/acc-1/entries", "POST", { type: "DEPOSIT", amount: 100000, gramPerUnit: 9, qty: 9 }), ctx);
    expect(savingsEntry.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ gramPerUnit: null, qty: null, amount: 100000 }),
    }));
  });
});

describe("DELETE /api/savings/[id]", () => {
  it("menolak menghapus akun milik pengguna lain dengan 403", async () => {
    savingsAccount.findUnique.mockResolvedValue({ ...ownCashAccount, userId: "user-2" });
    const res = await deleteAccount(jsonReq("http://x/api/savings/acc-1", "DELETE"), ctx);
    expect(res.status).toBe(403);
    expect(savingsAccount.delete).not.toHaveBeenCalled();
  });
});

describe("POST /api/savings", () => {
  it("menolak jenis selain CASH dan GOLD", async () => {
    const res = await createSavings(jsonReq("http://x/api/savings", "POST", { name: "X", kind: "BITCOIN", personal: true }));
    expect(res.status).toBe(400);
    expect(savingsAccount.create).not.toHaveBeenCalled();
  });

  it("menolak nama kosong", async () => {
    const res = await createSavings(jsonReq("http://x/api/savings", "POST", { name: "   ", kind: "CASH", personal: true }));
    expect(res.status).toBe(400);
    expect(savingsAccount.create).not.toHaveBeenCalled();
  });

  it("membuat akun pribadi milik pengguna yang login", async () => {
    savingsAccount.create.mockResolvedValue({ id: "acc-9" });
    const res = await createSavings(jsonReq("http://x/api/savings", "POST", { name: "Dompet", kind: "CASH", personal: true }));
    expect(res.status).toBe(201);
    expect(savingsAccount.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ isPersonal: true, userId: "user-1", kind: "CASH", name: "Dompet" }),
    }));
  });
});

describe("GET /api/savings", () => {
  it("memfilter akun keluarga dengan familyId dan isPersonal false", async () => {
    savingsAccount.findMany.mockResolvedValue([]);
    goldPrice.findFirst.mockResolvedValue(null);
    await listSavings(new Request("http://x/api/savings?personal=false"));
    expect(savingsAccount.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { familyId: "fam-1", isPersonal: false },
    }));
  });
});
