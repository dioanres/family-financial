import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getArisanMembership } from "@/lib/arisan-access";
import { getCurrentPeriod, calcPot, DESCRIPTION_MAX_LENGTH, normalizeDescription } from "@/lib/arisan";
import { richTextLength } from "@/lib/rich-text";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const access = await getArisanMembership(params.id, session.user.email);
    if (!access) return NextResponse.json({ error: "Arisan tidak ditemukan" }, { status: 404 });
    const { member, arisan, user } = access;

    const members = await prisma.arisanMember.findMany({
      where: { arisanId: arisan.id },
      include: { user: true },
      orderBy: { joinedAt: "asc" },
    });

    const periods = await prisma.arisanPeriod.findMany({
      where: { arisanId: arisan.id },
      include: {
        winner: { include: { user: true } },
        payments: true,
      },
      orderBy: { periodNumber: "asc" },
    });

    const currentPeriod = getCurrentPeriod(
      periods.map((p) => ({ periodNumber: p.periodNumber, winnerMemberId: p.winnerMemberId }))
    );

    return NextResponse.json({
      arisan: {
        id: arisan.id,
        name: arisan.name,
        description: arisan.description,
        status: arisan.status,
        contributionAmount: arisan.contributionAmount,
        paymentDueDay: arisan.paymentDueDay,
        drawDay: arisan.drawDay,
        startMonth: arisan.startMonth,
        joinCode: member.role === "ADMIN" ? arisan.joinCode : null,
      },
      myMemberId: member.id,
      myRole: member.role,
      myIsCreator: arisan.createdById === user.id,
      members: members.map((m) => ({
        id: m.id,
        userId: m.userId,
        name: m.user.name,
        email: m.user.email,
        role: m.role,
        hasWon: m.hasWon,
        isCreator: m.userId === arisan.createdById,
      })),
      periods: periods.map((p) => ({
        id: p.id,
        periodNumber: p.periodNumber,
        dueDate: p.dueDate,
        drawDate: p.drawDate,
        drawnAt: p.drawnAt,
        winner: p.winner ? { memberId: p.winner.id, name: p.winner.user.name } : null,
        payments: p.payments.map((pay) => ({ id: pay.id, memberId: pay.memberId, isPaid: pay.isPaid, paidAt: pay.paidAt })),
      })),
      currentPeriodNumber: currentPeriod?.periodNumber ?? null,
      potAmount: calcPot(arisan.contributionAmount, members.length),
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const access = await getArisanMembership(params.id, session.user.email);
    if (!access) return NextResponse.json({ error: "Arisan tidak ditemukan" }, { status: 404 });
    const { member, arisan } = access;

    if (member.role !== "ADMIN") {
      return NextResponse.json({ error: "Hanya admin yang dapat mengubah arisan" }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
    }

    const data: { name?: string; description?: string | null } = {};

    if ("name" in body) {
      const name = typeof body.name === "string" ? body.name.trim() : "";
      if (!name) {
        return NextResponse.json({ error: "Nama arisan wajib diisi" }, { status: 400 });
      }
      data.name = name;
    }

    if ("description" in body) {
      if (body.description != null && typeof body.description !== "string") {
        return NextResponse.json({ error: "Deskripsi tidak valid" }, { status: 400 });
      }
      if (typeof body.description === "string" && richTextLength(body.description) > DESCRIPTION_MAX_LENGTH) {
        return NextResponse.json(
          { error: `Deskripsi maksimal ${DESCRIPTION_MAX_LENGTH} karakter` },
          { status: 400 }
        );
      }
      data.description = normalizeDescription(body.description);
    }

    const updated = await prisma.arisan.update({
      where: { id: arisan.id },
      data,
    });

    return NextResponse.json({
      arisan: { id: updated.id, name: updated.name, description: updated.description },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}
