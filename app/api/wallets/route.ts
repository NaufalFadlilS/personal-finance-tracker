import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { walletSchema } from "@/lib/validation/schemas";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const installationId = searchParams.get("installationId") || "default-installation";

    const wallets = await prisma.wallet.findMany({
      where: { installationId, isDeleted: false },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ success: true, data: wallets });
  } catch (error: any) {
    console.error("GET /api/wallets error:", error);
    return NextResponse.json({ success: false, error: "Gagal mengambil data wallet" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = walletSchema.parse(body);
    const installationId = body.installationId || "default-installation";

    const wallet = await prisma.wallet.create({
      data: {
        id: body.id || undefined,
        name: validated.name,
        type: validated.type,
        openingBalance: validated.openingBalance,
        isActive: validated.isActive,
        installationId,
      },
    });

    return NextResponse.json({ success: true, data: wallet }, { status: 201 });
  } catch (error: any) {
    console.error("POST /api/wallets error:", error);
    return NextResponse.json(
      { success: false, error: error.errors ? error.errors[0].message : error.message || "Gagal membuat wallet" },
      { status: 400 }
    );
  }
}
