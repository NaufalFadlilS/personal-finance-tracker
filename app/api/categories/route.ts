import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { categorySchema } from "@/lib/validation/schemas";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const installationId = searchParams.get("installationId") || "default-installation";

    const categories = await prisma.category.findMany({
      where: {
        OR: [{ installationId }, { installationId: "default-installation" }],
        isDeleted: false,
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ success: true, data: categories });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Gagal mengambil kategori" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = categorySchema.parse(body);
    const installationId = body.installationId || "default-installation";

    const category = await prisma.category.create({
      data: {
        id: body.id || undefined,
        name: validated.name,
        type: validated.type,
        icon: validated.icon,
        color: validated.color,
        isActive: validated.isActive,
        installationId,
      },
    });

    return NextResponse.json({ success: true, data: category }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.errors ? error.errors[0].message : error.message || "Gagal membuat kategori" },
      { status: 400 }
    );
  }
}
