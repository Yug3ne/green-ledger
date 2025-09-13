import prisma from "@/lib/prisma";
import { getServerSession } from "@/lib/get-session";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  location: z.string().min(1),
  sector: z.string().min(1),
  capacityMW: z.number().optional(),
  estimatedLifetimeYears: z.number().optional(),
  estimatedCostUSD: z.number().optional(),
  fundingNeededUSD: z.number().optional(),
  operationalCostUSD: z.number().optional(),
  expectedROI: z.number().optional(),
  paybackPeriodYears: z.number().optional(),
  carbonOffsetTonnesPerYear: z.number().optional(),
  renewablePercentage: z.number().optional(),
  landUseHectares: z.number().optional(),
  waterUsageCubicMeters: z.number().optional(),
  communityImpactScore: z.number().optional(),
  technologyType: z.string().optional(),
  efficiencyPercentage: z.number().optional(),
  gridConnectivity: z.boolean().optional(),
  storageIncluded: z.boolean().optional(),
  averageUptimePercentage: z.number().optional(),
  regulatoryApproval: z.boolean().optional(),
  riskLevel: z.string().optional(),
  climateResilienceScore: z.number().optional(),
  legalDisputes: z.boolean().optional(),
});

export async function POST(req: Request) {
  const session = await getServerSession();
  if (!session?.user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.user.role !== "innovator")
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const json = await req.json();
  const parse = schema.safeParse(json);
  if (!parse.success) {
    return NextResponse.json(
      { error: "Invalid payload", issues: parse.error.issues },
      { status: 400 }
    );
  }

  const data = parse.data;

  const project = await prisma.project.create({
    data: {
      name: data.name,
      description: data.description,
      location: data.location,
      sector: data.sector,
      status: "PENDING",
      capacityMW: data.capacityMW,
      estimatedLifetimeYears: data.estimatedLifetimeYears,
      estimatedCostUSD: data.estimatedCostUSD,
      fundingNeededUSD: data.fundingNeededUSD,
      operationalCostUSD: data.operationalCostUSD,
      expectedROI: data.expectedROI,
      paybackPeriodYears: data.paybackPeriodYears,
      carbonOffsetTonnesPerYear: data.carbonOffsetTonnesPerYear,
      renewablePercentage: data.renewablePercentage,
      landUseHectares: data.landUseHectares,
      waterUsageCubicMeters: data.waterUsageCubicMeters,
      communityImpactScore: data.communityImpactScore,
      technologyType: data.technologyType,
      efficiencyPercentage: data.efficiencyPercentage,
      gridConnectivity: data.gridConnectivity,
      storageIncluded: data.storageIncluded,
      averageUptimePercentage: data.averageUptimePercentage,
      regulatoryApproval: data.regulatoryApproval,
      riskLevel: data.riskLevel,
      climateResilienceScore: data.climateResilienceScore,
      legalDisputes: data.legalDisputes,
      ownerId: session.user.id,
    },
    select: { id: true },
  });

  // AI evaluation is manual via Innovator Project page button

  return NextResponse.json({ id: project.id }, { status: 201 });
}
