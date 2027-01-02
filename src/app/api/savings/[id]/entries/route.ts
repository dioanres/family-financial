import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserAndFamilyId } from "@/lib/family";
import { accountBalance } from "@/lib/savings";
import { canAccessAccount } from "@/lib/savings-access";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { userId, familyId } = await getUserAndFamilyId(session.user.email);
    const account = await prisma.savingsAccount.findUnique({ where: { id: params.id } });
    if (!account) return NextResponse.json({ error: "Akun tidak ditemukan" }, { status: 404 });
    if (!canAccessAccount(account, { userId, familyId })) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const entries = await prisma.savingsEntry.findMany({
      where: { accountId: account.id },
      orderBy: { date: "desc" },
    });
    return NextResponse.json({ entries });
  } catch (error) {
    console.error("List savings entries error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { type, amount, gramPerUnit, qty, date, note } = await req.json();
    if (type !== "DEPOSIT" && type !== "WITHDRAW") {
      return NextResponse.json({ error: "Tipe harus DEPOSIT atau WITHDRAW" }, { status: 400 });
    }

    const { userId, familyId } = await getUserAndFamilyId(session.user.email);
    const account = await prisma.savingsAccount.findUnique({
      where: { id: params.id },
      include: { entries: true },
    });
    if (!account) return NextResponse.json({ error: "Akun tidak ditemukan" }, { status: 404 });
    if (!canAccessAccount(account, { userId, familyId })) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    // Emas: input gram per unit dan qty; total gram (amount) dihitung di server.
    // Nilai rupiah tidak disimpan, dihitung dari harga global saat ditampilkan.
    let total: number;
    let unitGram: number | null = null;
    let unitQty: number | null = null;
    if (account.kind === "GOLD") {
      if (typeof gramPerUnit !== "number" || !Number.isFinite(gramPerUnit) || gramPerUnit <= 0) {
        return NextResponse.json({ error: "Gram per unit harus angka lebih dari 0" }, { status: 400 });
      }
      if (!Number.isInteger(qty) || qty < 1) {
        return NextResponse.json({ error: "Qty harus bilangan bulat minimal 1" }, { status: 400 });
      }
      unitGram = gramPerUnit;
      unitQty = qty;
      total = gramPerUnit * qty;
    } else {
      if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
        return NextResponse.json({ error: "Jumlah harus angka lebih dari 0" }, { status: 400 });
      }
      total = amount;
    }

    if (type === "WITHDRAW" && total > accountBalance(account.entries)) {
      return NextResponse.json({ error: "Saldo tidak cukup untuk penarikan ini" }, { status: 400 });
    }

    const entry = await prisma.savingsEntry.create({
      data: {
        accountId: account.id,
        type,
        amount: total,
        gramPerUnit: unitGram,
        qty: unitQty,
        date: date ? new Date(date) : new Date(),
        note: typeof note === "string" && note.trim() ? note.trim() : null,
      },
    });
    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    console.error("Savings entry error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}
