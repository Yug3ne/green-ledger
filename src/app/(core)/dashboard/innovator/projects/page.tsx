import prisma from "@/lib/prisma";
import { getServerSession } from "@/lib/get-session";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BookmarkIcon } from "lucide-react";

export default async function InnovatorProjectsList() {
  const session = await getServerSession();
  if (!session?.user)
    redirect("/sign-in?redirect=/dashboard/innovator/projects");
  if (session.user.role !== "innovator") redirect("/dashboard");

  const projects = await prisma.project.findMany({
    where: { ownerId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: { proposal: true, _count: { select: { interests: true } } },
  });

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Projects</h1>
        <Link
          href="/dashboard/innovator"
          className="rounded-md border px-3 py-2 text-sm hover:bg-accent"
        >
          New Project
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <Link
            key={p.id}
            href={`/dashboard/innovator/${p.id}`}
            className="rounded-lg border p-4 hover:shadow-sm transition"
          >
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-medium">{p.name}</h2>
              <span className="text-xs uppercase tracking-wide text-muted-foreground">
                {p.status}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">
              <div>
                {p.sector} • {p.location}
              </div>
              <div>Capacity: {p.capacityMW ?? "-"} MW</div>
            </div>
            {p.proposal && (
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <Score label="AI" value={p.proposal.aiScore} />
                <Score label="Fin" value={p.proposal.financialScore} />
                <Score label="Sus" value={p.proposal.sustainabilityScore} />
              </div>
            )}
            <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
              <BookmarkIcon />
              <span>{p._count.interests}</span>
            </div>
          </Link>
        ))}
        {projects.length === 0 && (
          <div className="col-span-full text-sm text-muted-foreground">
            You have not submitted any projects yet.
          </div>
        )}
      </div>
    </main>
  );
}

function Score({ label, value }: { label: string; value?: number | null }) {
  return (
    <div className="rounded-md border p-2">
      <div className="text-muted-foreground text-[10px]">{label}</div>
      <div className="text-sm font-medium">{value ?? "-"}</div>
    </div>
  );
}
