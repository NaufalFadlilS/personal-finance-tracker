import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { budgetSchema } from "@/lib/validation/schemas";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const partialSchema = budgetSchema.partial();
    const validated = partialSchema.parse(body);

    const updated = await prisma.budget.update({
      where: { id },
      data: {
        ...validated,
        version: { increment: 1 },
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.errors ? error.errors[0].message : error.message || "Gagal update budget" },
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
    const updated = await prisma.budget.update({
      where: { id },
      data: {
        isDeleted: true,
        version: { increment: 1 },
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Gagal menghapus budget" }, { status: 500 });
  }
}
