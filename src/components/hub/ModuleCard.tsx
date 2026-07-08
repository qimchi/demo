import Link from "next/link";
import { BRAND, SHADOW } from "@/lib/tokens";
import { ArrowRightIcon } from "@/components/icons";
import { Pill } from "@/components/ui/Pill";
import type { ModuleMeta } from "@/demos/registry";

export function ModuleCard({ module: m }: { module: ModuleMeta }) {
  const Icon = m.icon;
  return (
    <Link
      href={m.path}
      className="group relative bg-white border border-gray-200 rounded-2xl p-6 flex flex-col gap-4 transition-all duration-200 hover:border-gray-300 hover:-translate-y-[1px]"
      style={{ boxShadow: SHADOW.card }}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          aria-hidden
          className="w-10 h-10 rounded-xl flex items-center justify-center transition-colors"
          style={{ background: BRAND.blueLight, color: BRAND.blue }}
        >
          <Icon size={20} />
        </span>
        <Pill tone={m.status === "interactive" ? "blue" : "gray"}>
          {m.status === "interactive" ? "Interactive" : "Preview"}
        </Pill>
      </div>

      <div className="flex flex-col gap-1.5">
        <h2 className="text-[17px] font-semibold tracking-tight text-gray-900 leading-snug">
          {m.title}
        </h2>
        <p className="text-[13px] text-gray-500 leading-relaxed">
          {m.description}
        </p>
      </div>

      <div className="mt-auto pt-2 flex items-center justify-between">
        <span className="text-[11px] font-mono text-gray-400">{m.path}</span>
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold text-white transition-colors"
          style={{ background: BRAND.blue, boxShadow: SHADOW.subtle }}
        >
          Open demo
          <ArrowRightIcon
            size={12}
            className="transition-transform group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </Link>
  );
}
