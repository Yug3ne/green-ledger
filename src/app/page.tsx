import { Button } from "@/components/ui/button";
import { getServerSession } from "@/lib/get-session";
import Link from "next/link";

export default async function Home() {
  const session = await getServerSession();
  const isLoggedIn = !!session?.user;

  return (
    <div className="min-h-svh bg-gradient-to-b from-secondary to-background">
      <header className="border-b bg-background/70 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            Green Ledger
          </Link>
          <div className="flex items-center gap-2">
            {isLoggedIn ? (
              <Button asChild>
                <Link href="/dashboard">Go to Dashboard</Link>
              </Button>
            ) : (
              <Button asChild>
                <Link href="/sign-in">Sign In</Link>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="px-4">
        <section className="mx-auto grid max-w-6xl items-center gap-8 py-12 md:grid-cols-2 md:py-20">
          <div>
            <h1 className="text-balance text-4xl font-semibold leading-tight sm:text-5xl">
              Accelerate climate innovation with investor-ready proposals
            </h1>
            <p className="text-muted-foreground mt-4 text-base sm:text-lg">
              Green Ledger connects clean-energy innovators with investors.
              Submit your project, get an AI-generated proposal, and showcase
              impact, returns, and risk—clearly.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {isLoggedIn ? (
                <Button asChild>
                  <Link href="/dashboard">Go to Dashboard</Link>
                </Button>
              ) : (
                <Button asChild>
                  <Link href="/sign-in">Get Started</Link>
                </Button>
              )}
              <Button asChild variant="outline">
                <Link href="#features">Learn More</Link>
              </Button>
            </div>
            <div className="mt-8 grid max-w-lg grid-cols-3 gap-3 text-center text-sm">
              <KPI
                label="AI Scores"
                value="Readiness • Financial • Sustainability • Risk"
              />
              <KPI label="Investor Fit" value="ROI • Payback • Carbon" />
              <KPI label="Fast Exports" value="One-click Preview & Download" />
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-6 rounded-2xl bg-primary/10 blur-2xl" />
            <div className="relative rounded-2xl border bg-card p-6 shadow-lg">
              <h3 className="text-lg font-medium">AI Proposal Preview</h3>
              <p className="text-muted-foreground mt-2 text-sm">
                Executive Summary, Scores, and a Detailed Report ready for
                investors.
              </p>
              <div className="mt-4 space-y-2 rounded-lg border p-4">
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  <Score label="AI" value={82} />
                  <Score label="Financial" value={78} />
                  <Score label="Sustainability" value={85} />
                  <Score label="Risk" value={38} />
                </div>
                <div className="h-28 overflow-hidden rounded-md bg-secondary/60 p-3 text-xs">
                  <p className="line-clamp-4 text-muted-foreground">
                    “This solar microgrid deployment demonstrates strong
                    technical feasibility and community impact, with meaningful
                    carbon abatement and a clear investment pathway.”
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-6xl py-12 md:py-16">
          <div className="grid gap-4 md:grid-cols-3">
            <Feature
              title="For Innovators"
              desc="Submit once. Our AI turns inputs into investor-grade proposals and downloadable previews."
            />
            <Feature
              title="For Investors"
              desc="Browse approved projects with clear ROI, risk, and impact—bookmark and connect."
            />
            <Feature
              title="Impact, Clear"
              desc="Quantify carbon reduction, resilience, and community benefits alongside returns."
            />
          </div>
        </section>

        <section className="mx-auto max-w-6xl rounded-2xl border bg-card p-8 text-center">
          <h2 className="text-2xl font-semibold">
            Build the future of clean energy
          </h2>
          <p className="text-muted-foreground mx-auto mt-2 max-w-2xl">
            Whether you develop projects or deploy capital, Green Ledger gives
            you transparent analysis and beautiful proposals in minutes.
          </p>
          <div className="mt-6 flex justify-center">
            {isLoggedIn ? (
              <Button asChild>
                <Link href="/dashboard">Go to Dashboard</Link>
              </Button>
            ) : (
              <Button asChild>
                <Link href="/sign-in">Get Started</Link>
              </Button>
            )}
          </div>
        </section>
      </main>

      <footer className="mt-12 border-t py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Green Ledger
      </footer>
    </div>
  );
}

function KPI({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border p-3">
      <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 text-xs font-medium">{value}</div>
    </div>
  );
}

function Feature({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
        ✔
      </div>
      <h3 className="text-base font-medium">{title}</h3>
      <p className="text-muted-foreground mt-1 text-sm">{desc}</p>
    </div>
  );
}

function Score({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border p-2">
      <div className="text-muted-foreground text-[10px]">{label}</div>
      <div className="text-sm font-medium">{value}</div>
    </div>
  );
}
