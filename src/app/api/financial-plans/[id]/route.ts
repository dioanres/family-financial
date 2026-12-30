import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserAndFamilyId } from "@/lib/family";
import { parseTargetAmount, summarizeFinancialPlan } from "@/lib/financial-plan";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { familyId } = await getUserAndFamilyId(session.user.email);
    const plan = await prisma.financialPlan.findUnique({
      where: { id: params.id },
      include: { entries: { orderBy: { date: "desc" } } },
    });
    if (!plan) return NextResponse.json({ error: "Rencana tidak ditemukan" }, { status: 404 });
    if (plan.familyId !== familyId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    return NextResponse.json({
      plan: { ...plan, totals: summarizeFinancialPlan(plan.entries) },
    });
  } catch {
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}

// Mengubah target nominal rencana. Kirim targetAmount kosong/null untuk menghapus target.
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { familyId } = await getUserAndFamilyId(session.user.email);
    const plan = await prisma.financialPlan.findUnique({ where: { id: params.id }, select: { familyId: true } });
    if (!plan) return NextResponse.json({ error: "Rencana tidak ditemukan" }, { status: 404 });
    if (plan.familyId !== familyId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json();
    const target = parseTargetAmount(body.targetAmount);
    if (!target.ok) return NextResponse.json({ error: "Target nominal harus lebih dari 0" }, { status: 400 });

    await prisma.financialPlan.update({ where: { id: params.id }, data: { targetAmount: target.value } });
    return NextResponse.json({ ok: true, targetAmount: target.value });
  } catch {
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { familyId } = await getUserAndFamilyId(session.user.email);
    const plan = await prisma.financialPlan.findUnique({ where: { id: params.id } });
    if (!plan) return NextResponse.json({ error: "Rencana tidak ditemukan" }, { status: 404 });
    if (plan.familyId !== familyId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    await prisma.financialPlan.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}
