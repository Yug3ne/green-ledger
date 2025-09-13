import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import { aiEvaluateProject } from "@/lib/utils";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const project = await prisma.project.findUnique({ where: { id } });
    if (!project)
      return NextResponse.json({ error: "Not found" }, { status: 404 });

    const result = await aiEvaluateProject(project);

    await prisma.$transaction(async (tx) => {
      await tx.proposal.upsert({
        where: { projectId: id },
        update: {
          aiScore: result.aiScore,
          financialScore: result.financialScore,
          sustainabilityScore: result.sustainabilityScore,
          riskScore: result.riskScore,
          summary: result.summary,
          report: result.report,
          documentUrl: result.documentUrl ?? `/api/projects/${id}/document`,
        },
        create: {
          projectId: id,
          aiScore: result.aiScore,
          financialScore: result.financialScore,
          sustainabilityScore: result.sustainabilityScore,
          riskScore: result.riskScore,
          summary: result.summary,
          report: result.report,
          documentUrl: result.documentUrl ?? `/api/projects/${id}/document`,
        },
      });
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
