import prisma from "@/lib/prisma";
import { getServerSession } from "@/lib/get-session";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function InvestorInterestsPage() {
  const session = await getServerSession();
  if (!session?.user)
    redirect("/sign-in?redirect=/dashboard/investor/interests");
  if (session.user.role !== "investor") redirect("/dashboard");

  const interests = await prisma.interest.findMany({
    where: { investorId: session.user.id },
    include: {
      project: {
        include: {
          proposal: true,
          _count: { select: { interests: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <h1 className="text-2xl font-semibold">My Interested Projects</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {interests.map((it) => (
          <Link
            key={it.id}
            href={`/dashboard/investor/${it.project.id}`}
            className="rounded-lg border p-4 hover:shadow-sm transition"
          >
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-medium">{it.project.name}</h2>
              <span className="text-xs uppercase tracking-wide text-muted-foreground">
                {it.project.status}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">
              <div>
                {it.project.sector} • {it.project.location}
              </div>
              <div>Capacity: {it.project.capacityMW ?? "-"} MW</div>
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
              <BookmarkIcon />
              <span>{it.project._count.interests}</span>
            </div>
          </Link>
        ))}
        {interests.length === 0 && (
          <div className="col-span-full text-sm text-muted-foreground">
            You have not marked interest in any projects yet.
          </div>
        )}
      </div>
    </main>
  );
}

function BookmarkIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="lucide lucide-bookmark"
    >
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
    </svg>
  );
}
