import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserAndFamilyId } from "@/lib/family";
import { parseTargetAmount, summarizeFinancialPlan } from "@/lib/financial-plan";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { familyId } = await getUserAndFamilyId(session.user.email);
    if (!familyId) return NextResponse.json({ plans: [] });

    const plans = await prisma.financialPlan.findMany({
      where: { familyId },
      include: { entries: { select: { type: true, amount: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      plans: plans.map(({ entries, ...plan }) => ({
        ...plan,
        totals: summarizeFinancialPlan(entries),
      })),
    });
  } catch {
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { familyId } = await getUserAndFamilyId(session.user.email);
    if (!familyId) return NextResponse.json({ error: "Anda belum tergabung dalam keluarga" }, { status: 400 });

    const body = await req.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    if (!name) return NextResponse.json({ error: "Nama rencana wajib diisi" }, { status: 400 });
    if (name.length > 80) return NextResponse.json({ error: "Nama rencana maksimal 80 karakter" }, { status: 400 });
    const target = parseTargetAmount(body.targetAmount);
    if (!target.ok) return NextResponse.json({ error: "Target nominal harus lebih dari 0" }, { status: 400 });

    const plan = await prisma.financialPlan.create({
      data: { name, description: description || null, targetAmount: target.value, familyId },
    });
    return NextResponse.json({ plan: { ...plan, totals: { income: 0, expense: 0, balance: 0 } } });
  } catch {
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}
