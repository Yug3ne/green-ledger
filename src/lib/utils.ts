import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

import { generateText } from "ai";
import { google } from "@ai-sdk/google";
import type { Project } from "@/generated/prisma";

export async function aiEvaluateProject(project: Project) {
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    throw new Error(
      "GOOGLE_GENERATIVE_AI_API_KEY is missing. Please set it in your .env"
    );
  }

  // -------- SYSTEM PROMPTS --------
  const system = `You are an expert energy-sector analyst tasked with evaluating submitted project proposals.
Your role is to analyze the provided project details and output a structured report that includes both quantitative scores and qualitative analysis.

Evaluate the project across the following criteria:
- Technical Feasibility (1–10)
- Financial Viability (1–10)
- Environmental Impact (1–10)
- Community & Social Impact (1–10)
- Risk Assessment (1–10)
- Overall Readiness Score (percentage based on all above)

Your response must be structured as follows (plain text):
---
Project Name: [name]
Overall Readiness Score: [0–100]%

Scores:
- Technical Feasibility: X/10
- Financial Viability: X/10
- Environmental Impact: X/10
- Community & Social Impact: X/10
- Risk Assessment: X/10

Detailed Report:
[3–5 paragraphs]

Recommendation:
[Approve / Needs Improvement / Reject]
---`;

  const user = `Input data:
Project name: ${project.name}
Description: ${project.description}
Location: ${project.location}
Sector: ${project.sector}

Capacity (MW): ${project.capacityMW ?? ""}
Estimated Lifetime (years): ${project.estimatedLifetimeYears ?? ""}
Estimated Cost (USD): ${project.estimatedCostUSD ?? ""}
Operational Cost (USD): ${project.operationalCostUSD ?? ""}
Funding Required (USD): ${project.fundingNeededUSD ?? ""}
Expected ROI (%): ${project.expectedROI ?? ""}
Payback Period (years): ${project.paybackPeriodYears ?? ""}

Carbon Reduction (tCO2/yr): ${project.carbonOffsetTonnesPerYear ?? ""}
Renewable Percentage (%): ${project.renewablePercentage ?? ""}
Land Use (hectares): ${project.landUseHectares ?? ""}
Water Usage (m3): ${project.waterUsageCubicMeters ?? ""}
Community Impact Score (0-100): ${project.communityImpactScore ?? ""}

Technology Type: ${project.technologyType ?? ""}
Efficiency (%): ${project.efficiencyPercentage ?? ""}
Grid Connectivity: ${project.gridConnectivity ?? ""}
Storage Included: ${project.storageIncluded ?? ""}
Average Uptime (%): ${project.averageUptimePercentage ?? ""}

Regulatory Approval: ${project.regulatoryApproval ?? ""}
Risk Level: ${project.riskLevel ?? ""}
Climate Resilience Score (0-100): ${project.climateResilienceScore ?? ""}
Legal Disputes: ${project.legalDisputes ?? ""}`;

  // -------- RUN AI ASSESSMENT --------
  const assessment = await generateText({
    model: google("gemini-2.5-flash"),
    system,
    prompt: user,
  });

  const summarySystem = `You are an investment-focused AI assistant. Your task is to take in the detailed assessment report of a project and generate a concise, investor-friendly summary.

Requirements:
- Write in clear, professional language.
- Highlight the opportunity, expected ROI, environmental impact, and community benefits.
- Keep it under 300 words.
- Emphasize why this project is or is not attractive for investment.
- Avoid technical jargon; focus on high-level investor concerns.

Output structure:
---
Project Name: [name]

Executive Summary:
[2–3 paragraphs]

Key Investment Highlights:
- ROI: [expected ROI]%
- Carbon Reduction: [carbon reduction metric]
- Job Creation: [job estimate]
- Timeline: [months]
- Funding Required: [$ amount]

AI Recommendation: [Invest / Caution / Not Recommended]
---`;

  const summaryRes = await generateText({
    model: google("gemini-2.5-flash"),
    system: summarySystem,
    prompt: assessment.text,
  });

  // -------- MAP RESULTS TO PROPOSAL --------
  const parsed = mapAssessmentToProposal(
    assessment.text,
    summaryRes.text,
    project
  );

  return {
    aiScore: parsed.aiScore,
    financialScore: parsed.financialScore,
    sustainabilityScore: parsed.sustainabilityScore,
    riskScore: parsed.riskScore,
    summary: parsed.summary,
    report: parsed.report,
    documentUrl: undefined,
  };
}

// -------- HELPERS --------
function mapAssessmentToProposal(
  assessment: string,
  summaryText: string,
  project: Project
) {
  const score = (re: RegExp, max: number, fallback: number) => {
    const m = assessment.match(re);
    if (!m) return fallback;
    const n = Number(m[1]);
    if (!Number.isFinite(n)) return fallback;
    if (max === 10)
      return Math.max(0, Math.min(100, Math.round((n / 10) * 100)));
    return Math.max(0, Math.min(100, n));
  };

  const readiness = score(/Overall Readiness Score:\s*(\d{1,3})%/i, 100, 65);
  const fin10 = score(/Financial Viability:\s*(\d{1,2})\s*\/\s*10/i, 10, 7);
  const env10 = score(/Environmental Impact:\s*(\d{1,2})\s*\/\s*10/i, 10, 7);
  const comm10 = score(
    /Community\s*&\s*Social Impact:\s*(\d{1,2})\s*\/\s*10/i,
    10,
    7
  );
  const risk10 = score(/Risk Assessment:\s*(\d{1,2})\s*\/\s*10/i, 10, 5);

  return {
    aiScore: readiness,
    financialScore: fin10,
    sustainabilityScore: Math.round((env10 + comm10) / 2),
    riskScore: 100 - risk10,
    summary: summaryText.trim(),
    report: assessment.trim(),
  };
}
