import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserAndFamilyId } from "@/lib/family";
import { accountBalance } from "@/lib/savings";
import { parseEntryInput } from "@/lib/savings-entry";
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

    const { userId, familyId } = await getUserAndFamilyId(session.user.email);
    const account = await prisma.savingsAccount.findUnique({
      where: { id: params.id },
      include: { entries: true },
    });
    if (!account) return NextResponse.json({ error: "Akun tidak ditemukan" }, { status: 404 });
    if (!canAccessAccount(account, { userId, familyId })) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    // Emas: total gram (amount) = gramPerUnit x qty, dihitung di server. Nilai rupiah dihitung saat ditampilkan.
    const parsed = parseEntryInput(await req.json(), account.kind as "CASH" | "GOLD");
    if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
    const value = parsed.value;

    if (value.type === "WITHDRAW" && value.amount > accountBalance(account.entries)) {
      return NextResponse.json({ error: "Saldo tidak cukup untuk penarikan ini" }, { status: 400 });
    }

    const entry = await prisma.savingsEntry.create({
      data: { accountId: account.id, ...value },
    });
    return NextResponse.json({ entry }, { status: 201 });
  } catch (error) {
    console.error("Savings entry error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}
