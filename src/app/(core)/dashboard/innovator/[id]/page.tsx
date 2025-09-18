import prisma from "@/lib/prisma";
import { getServerSession } from "@/lib/get-session";
import { redirect, notFound } from "next/navigation";
import { AssessButtons } from "./assess-buttons";
import { BookmarkIcon } from "lucide-react";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function InnovatorProjectDetail({ params }: Props) {
  const { id } = await params;
  const session = await getServerSession();
  if (!session?.user) redirect(`/sign-in?redirect=/dashboard/innovator/${id}`);
  if (session.user.role !== "innovator") redirect("/dashboard");

  const project = await prisma.project.findFirst({
    where: { id, ownerId: session.user.id },
    include: {
      proposal: true,
      _count: { select: { interests: true } },
      interests: {
        include: { investor: { select: { name: true, email: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!project) notFound();

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{project.name}</h1>
          <div className="text-sm text-muted-foreground">
            {project.sector} • {project.location}
          </div>
        </div>
        <AssessButtons
          projectId={project.id}
          hasProposal={!!project.proposal}
        />
      </div>

      <section className="grid gap-4 md:grid-cols-2">
        <Info label="Capacity (MW)" value={project.capacityMW} />
        <Info
          label="Funding Needed (USD)"
          value={formatUSD(project.fundingNeededUSD)}
        />
        <Info label="Expected ROI (%)" value={project.expectedROI} />
        <Info label="Status" value={project.status} />
      </section>

      <section className="rounded-lg border p-4">
        <h2 className="mb-2 text-lg font-medium">Investor Interest</h2>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <BookmarkIcon />
          <span>{project._count.interests} interested investors</span>
        </div>
        {project.interests.length > 0 && (
          <div className="mt-3 space-y-2">
            {project.interests.map((it) => (
              <div
                key={it.id}
                className="flex items-center justify-between text-sm"
              >
                <span>{it.investor.name}</span>
                <a
                  className="text-blue-600 hover:underline"
                  href={`mailto:${it.investor.email}`}
                >
                  {it.investor.email}
                </a>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-lg border p-4">
        <h2 className="mb-2 text-lg font-medium">Description</h2>
        <p className="text-sm text-muted-foreground whitespace-pre-line">
          {project.description}
        </p>
      </section>

      {project.proposal && (
        <section className="rounded-lg border p-4">
          <h2 className="mb-2 text-lg font-medium">AI Proposal</h2>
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
          </div>
        </section>
      )}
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



// Client buttons moved to separate file
