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

    const { type, amount, date, note, pricePerGram } = await req.json();
    if (type !== "DEPOSIT" && type !== "WITHDRAW") {
      return NextResponse.json({ error: "Tipe harus DEPOSIT atau WITHDRAW" }, { status: 400 });
    }
    if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: "Jumlah harus angka lebih dari 0" }, { status: 400 });
    }

    const { userId, familyId } = await getUserAndFamilyId(session.user.email);
    const account = await prisma.savingsAccount.findUnique({
      where: { id: params.id },
      include: { entries: true },
    });
    if (!account) return NextResponse.json({ error: "Akun tidak ditemukan" }, { status: 404 });
    if (!canAccessAccount(account, { userId, familyId })) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    // Emas: amount berarti qty (gram), dan harga per gram wajib supaya nilai rupiah bisa dihitung.
    let price: number | null = null;
    if (account.kind === "GOLD") {
      if (typeof pricePerGram !== "number" || !Number.isFinite(pricePerGram) || pricePerGram <= 0) {
        return NextResponse.json({ error: "Harga per gram harus angka lebih dari 0" }, { status: 400 });
      }
      price = pricePerGram;
    }

    if (type === "WITHDRAW" && amount > accountBalance(account.entries)) {
      return NextResponse.json({ error: "Saldo tidak cukup untuk penarikan ini" }, { status: 400 });
    }

    const entry = await prisma.savingsEntry.create({
      data: {
        accountId: account.id,
        type,
        amount,
        pricePerGram: price,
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
