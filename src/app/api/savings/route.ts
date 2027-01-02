import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserAndFamilyId } from "@/lib/family";
import { accountBalance } from "@/lib/savings";
import { getSavingsSummary } from "@/lib/savings-summary";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { userId, familyId } = await getUserAndFamilyId(session.user.email);
    const personal = new URL(req.url).searchParams.get("personal") === "true";

    const scope = personal ? (userId ? { userId } : null) : (familyId ? { familyId } : null);
    if (!scope) return NextResponse.json({ accounts: [], summary: null });

    const where = personal ? { userId, isPersonal: true } : { familyId, isPersonal: false };
    const accounts = await prisma.savingsAccount.findMany({
      where,
      include: { entries: true },
      orderBy: { createdAt: "asc" },
    });
    const summary = await getSavingsSummary(scope);

    return NextResponse.json({
      accounts: accounts.map((a) => ({ id: a.id, name: a.name, kind: a.kind, balance: accountBalance(a.entries) })),
      summary,
    });
  } catch (error) {
    console.error("Get savings error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { userId, familyId } = await getUserAndFamilyId(session.user.email);
    const { name, kind, personal } = await req.json();

    if (typeof name !== "string" || name.trim() === "" || name.trim().length > 60) {
      return NextResponse.json({ error: "Nama wajib diisi (maksimal 60 karakter)" }, { status: 400 });
    }
    if (kind !== "CASH" && kind !== "GOLD") {
      return NextResponse.json({ error: "Jenis harus CASH atau GOLD" }, { status: 400 });
    }

    if (personal === true) {
      if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      const account = await prisma.savingsAccount.create({
        data: { name: name.trim(), kind, isPersonal: true, userId, familyId: null },
      });
      return NextResponse.json({ account }, { status: 201 });
    }

    if (!familyId) return NextResponse.json({ error: "Anda belum tergabung dalam keluarga" }, { status: 400 });
    const account = await prisma.savingsAccount.create({
      data: { name: name.trim(), kind, isPersonal: false, userId: null, familyId },
    });
    return NextResponse.json({ account }, { status: 201 });
  } catch (error) {
    console.error("Create savings error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}
