import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserAndFamilyId } from "@/lib/family";
import { isEntryType } from "@/lib/financial-plan";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { familyId } = await getUserAndFamilyId(session.user.email);
    const plan = await prisma.financialPlan.findUnique({ where: { id: params.id } });
    if (!plan) return NextResponse.json({ error: "Rencana tidak ditemukan" }, { status: 404 });
    if (plan.familyId !== familyId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json();
    const amount = Number(body.amount);
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const date = body.date ? new Date(`${body.date}T12:00:00`) : new Date();

    if (!isEntryType(body.type)) return NextResponse.json({ error: "Jenis harus pemasukan atau pengeluaran" }, { status: 400 });
    if (!Number.isFinite(amount) || amount <= 0) return NextResponse.json({ error: "Nominal harus lebih dari 0" }, { status: 400 });
    if (!description) return NextResponse.json({ error: "Keterangan wajib diisi" }, { status: 400 });
    if (description.length > 120) return NextResponse.json({ error: "Keterangan maksimal 120 karakter" }, { status: 400 });
    if (Number.isNaN(date.getTime())) return NextResponse.json({ error: "Tanggal tidak valid" }, { status: 400 });

    const entry = await prisma.financialPlanEntry.create({
      data: { planId: plan.id, type: body.type, amount, description, date },
    });
    return NextResponse.json({ entry });
  } catch {
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}
