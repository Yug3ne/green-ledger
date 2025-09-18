import { getServerSession } from "@/lib/get-session";
import { redirect } from "next/navigation";

export default async function Page() {
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/sign-in?redirect=/dashboard");
  }

  const role = session.user.role;

  if (role === "investor") {
    redirect("/dashboard/investor");
  }

  if (role === "innovator") {
    redirect("/dashboard/innovator/projects");
  }

  redirect("/");
}
