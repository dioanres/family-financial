import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const latest = await prisma.goldPrice.findFirst({ orderBy: { date: "desc" } });
    return NextResponse.json({ price: latest ? { pricePerGram: latest.pricePerGram, date: latest.date } : null });
  } catch (error) {
    console.error("Get gold price error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan" }, { status: 500 });
  }
}
