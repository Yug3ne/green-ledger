"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

export function AssessButtons({
  projectId,
  hasProposal,
}: {
  projectId: string;
  hasProposal: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const [isListing, setListing] = useState(false);

  async function runAssessment() {
    startTransition(async () => {
      try {
        const res = await fetch(`/api/projects/${projectId}/evaluate`, {
          method: "POST",
        });
        if (!res.ok) throw new Error("Failed to run assessment");
        toast.success("AI assessment completed");
        // Force refresh of the page/data
        window.location.reload();
      } catch (e: any) {
        toast.error(e?.message || "Assessment failed");
      }
    });
  }

  async function listProject() {
    try {
      setListing(true);
      const res = await fetch(`/api/projects/${projectId}/list`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to list project");
      toast.success("Project listed for investors");
      window.location.reload();
    } catch (e: any) {
      toast.error(e?.message || "Listing failed");
    } finally {
      setListing(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={runAssessment}
        disabled={isPending}
        className="rounded-md border px-3 py-2 text-sm hover:bg-accent disabled:opacity-50"
      >
        {isPending
          ? "Running..."
          : hasProposal
          ? "Re-run Assessment"
          : "Start Assessment"}
      </button>
      {hasProposal && (
        <button
          onClick={listProject}
          disabled={isListing}
          className="rounded-md border px-3 py-2 text-sm hover:bg-accent disabled:opacity-50"
        >
          {isListing ? "Listing..." : "List for Investors"}
        </button>
      )}
    </div>
  );
}
