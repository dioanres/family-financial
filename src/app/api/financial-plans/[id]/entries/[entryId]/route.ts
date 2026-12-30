import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserAndFamilyId } from "@/lib/family";

export async function DELETE(_req: Request, { params }: { params: { id: string; entryId: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { familyId } = await getUserAndFamilyId(session.user.email);
    const entry = await prisma.financialPlanEntry.findUnique({
      where: { id: params.entryId },
      include: { plan: true },
    });
    if (!entry || entry.planId !== params.id) return NextResponse.json({ error: "Entri tidak ditemukan" }, { status: 404 });
    if (entry.plan.familyId !== familyId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    await prisma.financialPlanEntry.delete({ where: { id: params.entryId } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}
