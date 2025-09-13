import prisma from "@/lib/prisma";
import { getServerSession } from "@/lib/get-session";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function InvestorListPage() {
  const session = await getServerSession();
  if (!session?.user) redirect("/sign-in?redirect=/dashboard/investor");
  if (session.user.role !== "investor") redirect("/dashboard");

  const projects = await prisma.project.findMany({
    where: { status: "APPROVED" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      sector: true,
      location: true,
      capacityMW: true,
      fundingNeededUSD: true,
      proposal: {
        select: {
          financialScore: true,
          sustainabilityScore: true,
          riskScore: true,
        },
      },
    },
  });

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <h1 className="text-2xl font-semibold">Approved Energy Projects</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <Link
            key={p.id}
            href={`/dashboard/investor/${p.id}`}
            className="rounded-lg border p-4 hover:shadow-sm transition"
          >
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-medium">{p.name}</h2>
              <span className="text-xs text-muted-foreground">{p.sector}</span>
            </div>
            <div className="text-sm text-muted-foreground">
              <div>{p.location}</div>
              <div>Capacity: {p.capacityMW ?? "-"} MW</div>
              <div>Funding Needed: {formatUSD(p.fundingNeededUSD)}</div>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
              <Score label="Financial" value={p.proposal?.financialScore} />
              <Score
                label="Sustainability"
                value={p.proposal?.sustainabilityScore}
              />
              <Score label="Risk" value={p.proposal?.riskScore} />
            </div>
          </Link>
        ))}
        {projects.length === 0 && (
          <div className="col-span-full text-sm text-muted-foreground">
            No approved projects yet.
          </div>
        )}
      </div>
    </main>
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

function Score({ label, value }: { label: string; value?: number | null }) {
  return (
    <div className="rounded-md border p-2">
      <div className="text-muted-foreground text-[10px]">{label}</div>
      <div className="text-sm font-medium">{value ?? "-"}</div>
    </div>
  );
}
