import prisma from "@/lib/prisma";
import { getServerSession } from "@/lib/get-session";
import { redirect, notFound } from "next/navigation";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ProposalPreview({ params }: Props) {
  const { id } = await params;
  const session = await getServerSession();
  if (!session?.user)
    redirect(`/sign-in?redirect=/dashboard/innovator/${id}/preview`);
  if (session.user.role !== "innovator") redirect("/dashboard");

  const project = await prisma.project.findFirst({
    where: { id, ownerId: session.user.id },
    include: { proposal: true },
  });
  if (!project || !project.proposal) notFound();

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 space-y-6 print:max-w-none">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Proposal Preview</h1>
        <button
          className="rounded-md border px-3 py-2 text-sm hover:bg-accent"
          onClick={() => window.print()}
        >
          Print / Save as PDF
        </button>
      </div>

      <section className="rounded-lg border p-4">
        <h2 className="mb-2 text-lg font-medium">{project.name}</h2>
        <div className="text-sm text-muted-foreground">
          {project.sector} • {project.location}
        </div>
      </section>

      <section className="rounded-lg border p-4">
        <h3 className="mb-2 text-base font-medium">Executive Summary</h3>
        <p className="whitespace-pre-line text-sm text-muted-foreground">
          {project.proposal.summary}
        </p>
      </section>

      <section className="rounded-lg border p-4">
        <h3 className="mb-2 text-base font-medium">Detailed Report</h3>
        <p className="whitespace-pre-line text-sm text-muted-foreground">
          {project.proposal.report}
        </p>
      </section>
    </main>
  );
}
