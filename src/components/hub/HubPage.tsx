import { MODULES } from "@/demos/registry";
import { StableyardMark } from "@/components/icons";
import { ModuleCard } from "./ModuleCard";

export default function HubPage() {
  return (
    <div className="min-h-dvh w-full bg-white overflow-y-auto">
      <div className="mx-auto max-w-[960px] px-6 py-12 md:py-20 flex flex-col gap-10">
        <header className="flex flex-col gap-4 max-w-2xl">
          <div className="flex items-center gap-2">
            <StableyardMark size={22} />
            <span className="text-[11px] uppercase tracking-[0.14em] font-semibold text-gray-500">
              Stableyard
            </span>
          </div>
          <h1 className="text-3xl md:text-[34px] font-semibold tracking-tight text-gray-900 leading-tight">
            Stableyard Demo Suite
          </h1>
          <p className="text-[15px] text-gray-500 leading-relaxed">
            Interactive product walkthroughs to show how stablecoin payments
            settle and operate.
          </p>
        </header>

        <section
          aria-label="Demo modules"
          className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5"
        >
          {MODULES.map((m) => (
            <ModuleCard key={m.id} module={m} />
          ))}
        </section>

        <footer className="pt-6 border-t border-gray-100 flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] text-gray-400">
          <span>UI only · No backend, no real payments.</span>
          <span className="font-mono">v0.1.0</span>
        </footer>
      </div>
    </div>
  );
}
