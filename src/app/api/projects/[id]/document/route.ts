import prisma from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        proposal: true,
        owner: { select: { name: true, email: true } },
      },
    });
    if (!project || !project.proposal) {
      return new Response("Not found", { status: 404 });
    }

    const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(project.name)} - Proposal</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font-family: system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, sans-serif; line-height: 1.5; color: #0f172a; }
      .container { max-width: 768px; margin: 2rem auto; padding: 0 1rem; }
      h1 { font-size: 1.5rem; margin-bottom: 0.25rem; }
      .muted { color: #64748b; font-size: 0.9rem; }
      section { border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1rem; margin-top: 1rem; }
      pre { white-space: pre-wrap; font: inherit; }
    </style>
  </head>
  <body>
    <div class="container">
      <h1>${escapeHtml(project.name)}</h1>
      <div class="muted">${escapeHtml(project.sector)} • ${escapeHtml(
      project.location
    )}</div>

      <section>
        <h2>Executive Summary</h2>
        <pre>${escapeHtml(project.proposal.summary || "")}</pre>
      </section>

      <section>
        <h2>Detailed Report</h2>
        <pre>${escapeHtml(project.proposal.report || "")}</pre>
      </section>
    </div>
  </body>
</html>`;

    return new Response(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Disposition": `attachment; filename="${slugify(
          project.name
        )}-proposal.html"`,
      },
    });
  } catch (e) {
    console.error(e);
    return new Response("Internal Server Error", { status: 500 });
  }
}

function slugify(text: string) {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "proposal"
  );
}

function escapeHtml(input: string) {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
