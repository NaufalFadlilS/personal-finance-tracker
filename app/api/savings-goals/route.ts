import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { savingsGoalSchema } from "@/lib/validation/schemas";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const installationId = searchParams.get("installationId") || "default-installation";

    const goals = await prisma.savingsGoal.findMany({
      where: { installationId, isDeleted: false },
      orderBy: { createdAt: "desc" },
    });

    const goalIds = goals.map((g) => g.id);
    const contributions = await prisma.savingsGoalContribution.findMany({
      where: {
        goalId: { in: goalIds },
        isDeleted: false,
      },
      orderBy: { contributionDate: "desc" },
    });

    return NextResponse.json({ success: true, data: { goals, contributions } });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Gagal mengambil target tabungan" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = savingsGoalSchema.parse(body);
    const installationId = body.installationId || "default-installation";

    const goal = await prisma.savingsGoal.create({
      data: {
        id: body.id || undefined,
        name: validated.name,
        targetAmount: validated.targetAmount,
        currentAmount: 0,
        deadline: validated.deadline,
        status: "ACTIVE",
        installationId,
      },
    });

    return NextResponse.json({ success: true, data: goal }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.errors ? error.errors[0].message : error.message || "Gagal membuat target tabungan" },
      { status: 400 }
    );
  }
}
