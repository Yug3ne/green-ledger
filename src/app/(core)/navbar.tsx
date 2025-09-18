import { UserDropdown } from "@/components/user-dropdown";
import { getServerSession } from "@/lib/get-session";

import Link from "next/link";

export async function Navbar() {
  const session = await getServerSession();
  const user = session?.user;

  if (!user) return null;

  return (
    <header className="bg-background border-b">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 font-semibold"
        >
          Green Ledger
        </Link>
        <div className="flex items-center gap-2">
          {user.role === "innovator" && (
            <>
              <Link
                href="/dashboard/innovator/projects"
                className="rounded-md border px-3 py-2 text-sm hover:bg-accent"
              >
                My Projects
              </Link>
            </>
          )}
          {user.role === "investor" && (
            <Link
              href="/dashboard/investor/interests"
              className="rounded-md border px-3 py-2 text-sm hover:bg-accent"
            >
              My Interests
            </Link>
          )}
          <UserDropdown user={user} />
        </div>
      </div>
    </header>
  );
}
