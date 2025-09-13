import prisma from "@/lib/prisma";
import { getServerSession } from "@/lib/get-session";
import { notFound, redirect } from "next/navigation";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function InvestorProjectDetailPage({ params }: Props) {
  const { id } = await params;
  const session = await getServerSession();
  if (!session?.user) redirect(`/sign-in?redirect=/dashboard/investor/${id}`);
  if (session.user.role !== "investor") redirect("/dashboard");

  const project = await prisma.project.findFirst({
    where: { id, status: "APPROVED" },
    include: { proposal: true, owner: { select: { name: true } } },
  });

  if (!project) notFound();

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{project.name}</h1>
        <div className="text-sm text-muted-foreground">
          {project.sector} • {project.location}
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-2">
        <Info label="Capacity (MW)" value={project.capacityMW} />
        <Info
          label="Funding Needed (USD)"
          value={formatUSD(project.fundingNeededUSD)}
        />
        <Info label="Expected ROI (%)" value={project.expectedROI} />
        <Info
          label="Payback Period (years)"
          value={project.paybackPeriodYears}
        />
      </section>

      {project.proposal && (
        <section className="rounded-lg border p-4">
          <h2 className="mb-2 text-lg font-medium">AI Evaluation</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Score label="AI Score" value={project.proposal.aiScore} />
            <Score label="Financial" value={project.proposal.financialScore} />
            <Score
              label="Sustainability"
              value={project.proposal.sustainabilityScore}
            />
            <Score label="Risk" value={project.proposal.riskScore} />
          </div>
          <div className="mt-4 space-y-2">
            <h3 className="text-sm font-medium">Summary</h3>
            <p className="text-sm text-muted-foreground whitespace-pre-line">
              {project.proposal.summary}
            </p>
            <h3 className="text-sm font-medium mt-4">Report</h3>
            <p className="text-sm text-muted-foreground whitespace-pre-line">
              {project.proposal.report}
            </p>
            {project.proposal.documentUrl && (
              <a
                href={project.proposal.documentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-3 rounded-md border px-3 py-2 text-sm hover:bg-accent"
              >
                Download Proposal
              </a>
            )}
          </div>
        </section>
      )}

      <form action={`/api/projects/${project.id}/interest`} method="post">
        <button
          type="submit"
          className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-accent"
        >
          I’m Interested
        </button>
      </form>
    </main>
  );
}

function Info({
  label,
  value,
}: {
  label: string;
  value: number | string | null | undefined;
}) {
  return (
    <div className="rounded-lg border p-4">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-sm font-medium">{value ?? "-"}</div>
    </div>
  );
}

function Score({ label, value }: { label: string; value?: number | null }) {
  return (
    <div className="rounded-md border p-2 text-center">
      <div className="text-muted-foreground text-[10px]">{label}</div>
      <div className="text-sm font-medium">{value ?? "-"}</div>
    </div>
  );
}

function formatUSD(value?: number | null) {
  if (typeof value !== "number") return "-";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}
