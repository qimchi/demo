import { ModuleShell } from "@/components/demo-shell/ModuleShell";

// Route-group layout: every page under app/(modules)/ gets the sidebar shell.
// The hub at app/page.tsx sits OUTSIDE this group and stays clean.
export default function ModulesLayout({ children }: { children: React.ReactNode }) {
  return <ModuleShell>{children}</ModuleShell>;
}
