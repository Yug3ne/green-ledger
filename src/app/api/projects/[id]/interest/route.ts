import prisma from "@/lib/prisma";
import { getServerSession } from "@/lib/get-session";
import { NextResponse, type NextRequest } from "next/server";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params; 
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.user.role !== "investor") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const projectId = id;
    const project = await prisma.project.findFirst({
      where: { id: projectId, status: "APPROVED" },
      select: { id: true },
    });
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const interest = await prisma.interest.upsert({
      where: {
        investorId_projectId: {
          investorId: session.user.id,
          projectId,
        },
      },
      update: {},
      create: {
        investorId: session.user.id,
        projectId,
      },
    });

    return NextResponse.json({ ok: true, interestId: interest.id });
  } catch (err) {
    console.error("interest_api_error", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
