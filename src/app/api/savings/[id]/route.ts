import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserAndFamilyId } from "@/lib/family";
import { canAccessAccount } from "@/lib/savings-access";

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { userId, familyId } = await getUserAndFamilyId(session.user.email);
    const account = await prisma.savingsAccount.findUnique({ where: { id: params.id } });
    if (!account) return NextResponse.json({ error: "Akun tidak ditemukan" }, { status: 404 });
    if (!canAccessAccount(account, { userId, familyId })) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    await prisma.savingsAccount.delete({ where: { id: account.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete savings error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}
