import prisma from "@/lib/prisma";
import { getServerSession } from "@/lib/get-session";
import { NextResponse } from "next/server";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session?.user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "innovator")
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const project = await prisma.project.findFirst({
    where: { id, ownerId: session.user.id },
    include: { proposal: true },
  });
  if (!project)
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!project.proposal)
    return NextResponse.json(
      { error: "Proposal required before listing" },
      { status: 400 }
    );

  const status = project.proposal.aiScore >= 70 ? "APPROVED" : "REJECTED";
  const updated = await prisma.project.update({
    where: { id },
    data: { status },
  });
  return NextResponse.json({ id: updated.id, status: updated.status });
}
