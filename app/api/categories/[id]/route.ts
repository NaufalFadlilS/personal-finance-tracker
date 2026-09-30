import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { categorySchema } from "@/lib/validation/schemas";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const partialSchema = categorySchema.partial();
    const validated = partialSchema.parse(body);

    const updated = await prisma.category.update({
      where: { id },
      data: {
        ...validated,
        version: { increment: 1 },
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.errors ? error.errors[0].message : error.message || "Gagal update kategori" },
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
    // PRD rule: historical integrity - soft-delete/deactivate
    const updated = await prisma.category.update({
      where: { id },
      data: {
        isDeleted: true,
        isActive: false,
        version: { increment: 1 },
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Gagal menghapus kategori" }, { status: 500 });
  }
}
