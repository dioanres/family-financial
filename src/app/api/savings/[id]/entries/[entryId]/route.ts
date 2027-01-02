import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserAndFamilyId } from "@/lib/family";
import { accountBalance } from "@/lib/savings";
import { canAccessAccount } from "@/lib/savings-access";
import { parseEntryInput } from "@/lib/savings-entry";

// Memuat akun beserta catatannya, lalu memastikan catatan itu milik akun tersebut.
type LoadedEntry =
  | { ok: true; account: { kind: string }; others: { type: string; amount: number }[] }
  | { ok: false; response: NextResponse };

async function loadEntry(accountId: string, entryId: string, email: string): Promise<LoadedEntry> {
  const { userId, familyId } = await getUserAndFamilyId(email);
  const account = await prisma.savingsAccount.findUnique({
    where: { id: accountId },
    include: { entries: true },
  });
  if (!account) return { ok: false, response: NextResponse.json({ error: "Akun tidak ditemukan" }, { status: 404 }) };
  if (!canAccessAccount(account, { userId, familyId })) return { ok: false, response: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  if (!account.entries.some((e) => e.id === entryId)) {
    return { ok: false, response: NextResponse.json({ error: "Catatan tidak ditemukan" }, { status: 404 }) };
  }
  const others = account.entries.filter((e) => e.id !== entryId);
  return { ok: true, account, others };
}

export async function PUT(req: Request, { params }: { params: { id: string; entryId: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const found = await loadEntry(params.id, params.entryId, session.user.email);
    if (!found.ok) return found.response;

    const parsed = parseEntryInput(await req.json(), found.account.kind as "CASH" | "GOLD");
    if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

    // Saldo setelah edit: semua catatan lain ditambah catatan yang sudah diubah.
    const change = parsed.value.type === "DEPOSIT" ? parsed.value.amount : -parsed.value.amount;
    if (accountBalance(found.others) + change < 0) {
      return NextResponse.json({ error: "Saldo tidak cukup untuk perubahan ini" }, { status: 400 });
    }

    const entry = await prisma.savingsEntry.update({
      where: { id: params.entryId },
      data: parsed.value,
    });
    return NextResponse.json({ entry });
  } catch (error) {
    console.error("Update savings entry error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string; entryId: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const found = await loadEntry(params.id, params.entryId, session.user.email);
    if (!found.ok) return found.response;

    // Menghapus setoran tidak boleh membuat saldo akun negatif.
    if (accountBalance(found.others) < 0) {
      return NextResponse.json({ error: "Saldo tidak cukup jika catatan ini dihapus" }, { status: 400 });
    }

    await prisma.savingsEntry.delete({ where: { id: params.entryId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete savings entry error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}
