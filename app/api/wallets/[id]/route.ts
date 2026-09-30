import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { walletSchema } from "@/lib/validation/schemas";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const wallet = await prisma.wallet.findUnique({
      where: { id },
    });

    if (!wallet || wallet.isDeleted) {
      return NextResponse.json({ success: false, error: "Wallet tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: wallet });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Gagal mengambil wallet" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const partialSchema = walletSchema.partial();
    const validated = partialSchema.parse(body);

    const updated = await prisma.wallet.update({
      where: { id },
      data: {
        ...validated,
        version: { increment: 1 },
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.errors ? error.errors[0].message : error.message || "Gagal update wallet" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    // Soft delete to preserve historical integrity
    const updated = await prisma.wallet.update({
      where: { id },
      data: {
        isDeleted: true,
        isActive: false,
        version: { increment: 1 },
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Gagal menghapus wallet" }, { status: 500 });
  }
}
