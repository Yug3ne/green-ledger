"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";

const schema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  location: z.string().min(1),
  sector: z.string().min(1),
  capacityMW: z.coerce.number().optional(),
  estimatedLifetimeYears: z.coerce.number().optional(),
  estimatedCostUSD: z.coerce.number().optional(),
  fundingNeededUSD: z.coerce.number().optional(),
  operationalCostUSD: z.coerce.number().optional(),
  expectedROI: z.coerce.number().optional(),
  paybackPeriodYears: z.coerce.number().optional(),
  carbonOffsetTonnesPerYear: z.coerce.number().optional(),
  renewablePercentage: z.coerce.number().optional(),
  landUseHectares: z.coerce.number().optional(),
  waterUsageCubicMeters: z.coerce.number().optional(),
  communityImpactScore: z.coerce.number().optional(),
  technologyType: z.string().optional(),
  efficiencyPercentage: z.coerce.number().optional(),
  gridConnectivity: z.coerce.boolean().optional(),
  storageIncluded: z.coerce.boolean().optional(),
  averageUptimePercentage: z.coerce.number().optional(),
  regulatoryApproval: z.coerce.boolean().optional(),
  riskLevel: z.string().optional(),
  climateResilienceScore: z.coerce.number().optional(),
  legalDisputes: z.coerce.boolean().optional(),
});

type Values = z.infer<typeof schema>;

export default function InnovatorSubmitPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const form = useForm<Values>({ resolver: zodResolver(schema) as any });

  async function onSubmit(values: Values) {
    setError(null);
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error || "Failed to create project");
      return;
    }
    const data = await res.json();
    router.push(`/dashboard/innovator/projects`);
  }

  const submitting = form.formState.isSubmitting;

  return (
    <main className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="mb-4 text-2xl font-semibold">Submit Energy Project</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
        }}
        onKeyDownCapture={(e) => {
          if ((e.key === "Enter" || e.key === "NumpadEnter") && step < 3) {
            const target = e.target as HTMLElement | null;
            const isTextarea =
              target?.tagName === "TEXTAREA" || !!target?.closest?.("textarea");
            if (!isTextarea) {
              e.preventDefault();
              e.stopPropagation();
            }
          }
        }}
        className="space-y-4"
      >
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Name</label>
              <input
                className="mt-1 w-full rounded-md border p-2"
                {...form.register("name")}
              />
              <p className="text-xs text-red-600">
                {form.formState.errors.name?.message}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium">Description</label>
              <textarea
                className="mt-1 w-full rounded-md border p-2"
                rows={4}
                {...form.register("description")}
              />
              <p className="text-xs text-red-600">
                {form.formState.errors.description?.message}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium">Location</label>
                <input
                  className="mt-1 w-full rounded-md border p-2"
                  {...form.register("location")}
                />
                <p className="text-xs text-red-600">
                  {form.formState.errors.location?.message}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium">Sector</label>
                <input
                  className="mt-1 w-full rounded-md border p-2"
                  {...form.register("sector")}
                />
                <p className="text-xs text-red-600">
                  {form.formState.errors.sector?.message}
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium">
                  Capacity (MW)
                </label>
                <input
                  type="number"
                  step="any"
                  className="mt-1 w-full rounded-md border p-2"
                  {...form.register("capacityMW")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium">
                  Estimated Lifetime (years)
                </label>
                <input
                  type="number"
                  className="mt-1 w-full rounded-md border p-2"
                  {...form.register("estimatedLifetimeYears")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium">
                  Estimated Cost (USD)
                </label>
                <input
                  type="number"
                  step="any"
                  className="mt-1 w-full rounded-md border p-2"
                  {...form.register("estimatedCostUSD")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium">
                  Funding Needed (USD)
                </label>
                <input
                  type="number"
                  step="any"
                  className="mt-1 w-full rounded-md border p-2"
                  {...form.register("fundingNeededUSD")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium">
                  Operational Cost (USD)
                </label>
                <input
                  type="number"
                  step="any"
                  className="mt-1 w-full rounded-md border p-2"
                  {...form.register("operationalCostUSD")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium">
                  Expected ROI (%)
                </label>
                <input
                  type="number"
                  step="any"
                  className="mt-1 w-full rounded-md border p-2"
                  {...form.register("expectedROI")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium">
                  Carbon Reduction (tCO2/yr)
                </label>
                <input
                  type="number"
                  step="any"
                  className="mt-1 w-full rounded-md border p-2"
                  {...form.register("carbonOffsetTonnesPerYear")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium">
                  Timeline (years)
                </label>
                <input
                  type="number"
                  className="mt-1 w-full rounded-md border p-2"
                  {...form.register("paybackPeriodYears")}
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium">
                  Renewable Percentage (%)
                </label>
                <input
                  type="number"
                  step="any"
                  className="mt-1 w-full rounded-md border p-2"
                  {...form.register("renewablePercentage")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium">
                  Land Use (hectares)
                </label>
                <input
                  type="number"
                  step="any"
                  className="mt-1 w-full rounded-md border p-2"
                  {...form.register("landUseHectares")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium">
                  Water Usage (m³)
                </label>
                <input
                  type="number"
                  step="any"
                  className="mt-1 w-full rounded-md border p-2"
                  {...form.register("waterUsageCubicMeters")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium">
                  Community Impact Score (0-100)
                </label>
                <input
                  type="number"
                  className="mt-1 w-full rounded-md border p-2"
                  {...form.register("communityImpactScore")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium">
                  Technology Type
                </label>
                <input
                  className="mt-1 w-full rounded-md border p-2"
                  {...form.register("technologyType")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium">
                  Efficiency (%)
                </label>
                <input
                  type="number"
                  step="any"
                  className="mt-1 w-full rounded-md border p-2"
                  {...form.register("efficiencyPercentage")}
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="gridConnectivity"
                  type="checkbox"
                  className="h-4 w-4"
                  {...form.register("gridConnectivity")}
                />
                <label htmlFor="gridConnectivity" className="text-sm">
                  Grid Connectivity
                </label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="storageIncluded"
                  type="checkbox"
                  className="h-4 w-4"
                  {...form.register("storageIncluded")}
                />
                <label htmlFor="storageIncluded" className="text-sm">
                  Storage Included
                </label>
              </div>
              <div>
                <label className="block text-sm font-medium">
                  Average Uptime (%)
                </label>
                <input
                  type="number"
                  step="any"
                  className="mt-1 w-full rounded-md border p-2"
                  {...form.register("averageUptimePercentage")}
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="regulatoryApproval"
                  type="checkbox"
                  className="h-4 w-4"
                  {...form.register("regulatoryApproval")}
                />
                <label htmlFor="regulatoryApproval" className="text-sm">
                  Regulatory Approval
                </label>
              </div>
              <div>
                <label className="block text-sm font-medium">Risk Level</label>
                <input
                  className="mt-1 w-full rounded-md border p-2"
                  {...form.register("riskLevel")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium">
                  Climate Resilience Score (0-100)
                </label>
                <input
                  type="number"
                  className="mt-1 w-full rounded-md border p-2"
                  {...form.register("climateResilienceScore")}
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="legalDisputes"
                  type="checkbox"
                  className="h-4 w-4"
                  {...form.register("legalDisputes")}
                />
                <label htmlFor="legalDisputes" className="text-sm">
                  Legal Disputes
                </label>
              </div>
            </div>
          </div>
        )}

        {error && <div className="text-sm text-red-600">{error}</div>}

        <div className="flex items-center justify-between">
          <button
            type="button"
            className="rounded-md border px-4 py-2 text-sm hover:bg-accent disabled:opacity-50"
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1}
          >
            Back
          </button>
          {step < 3 ? (
            <button
              type="button"
              className="rounded-md border px-4 py-2 text-sm hover:bg-accent"
              onClick={() => setStep(step + 1)}
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              onClick={() => form.handleSubmit(onSubmit)()}
              disabled={submitting}
              className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-accent disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Submit"}
            </button>
          )}
        </div>
      </form>
    </main>
  );
}
