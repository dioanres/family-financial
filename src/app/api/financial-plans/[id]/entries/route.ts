import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserAndFamilyId } from "@/lib/family";
import { parseEntryInput } from "@/lib/financial-plan";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { familyId } = await getUserAndFamilyId(session.user.email);
    const plan = await prisma.financialPlan.findUnique({ where: { id: params.id } });
    if (!plan) return NextResponse.json({ error: "Rencana tidak ditemukan" }, { status: 404 });
    if (plan.familyId !== familyId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const parsed = parseEntryInput(await req.json());
    if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

    const entry = await prisma.financialPlanEntry.create({
      data: { planId: plan.id, ...parsed.value },
    });
    return NextResponse.json({ entry });
  } catch {
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}
