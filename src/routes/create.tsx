import { createFileRoute } from "@tanstack/react-router";
import { Creator } from "@/components/dove/creator";
import { StudioShell } from "@/components/dove/studio-shell";
import { isTemplate, type Template } from "@/lib/memory";

export const Route = createFileRoute("/create")({
  validateSearch: (search: Record<string, unknown>): { template?: Template } =>
    isTemplate(search["template"]) ? { template: search["template"] } : {},
  head: () => ({
    meta: [
      { title: "Create your memory — DOVE" },
      { name: "description", content: "Write down the day you met, choose a design, and download or share your keepsake." },
      { property: "og:title", content: "Create your memory — DOVE" },
      { property: "og:type", content: "website" },
    ],
  }),
  component: CreatePage,
});

function CreatePage() {
  const { template } = Route.useSearch();
  return (
    <StudioShell>
      <Creator initialTemplate={template} />
    </StudioShell>
  );
}
