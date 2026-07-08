import { SHADOW } from "@/lib/tokens";
import type { ComponentType } from "react";

export function ComingSoon({
  title,
  blurb,
  Icon,
}: {
  title: string;
  blurb: string;
  Icon: ComponentType<{ size?: number; className?: string }>;
}) {
  return (
    <div className="h-full w-full flex items-center justify-center bg-white px-6">
      <div
        className="max-w-md w-full bg-white border border-gray-200 rounded-2xl px-8 py-10 text-center"
        style={{ boxShadow: SHADOW.card }}
      >
        <div
          className="mx-auto w-12 h-12 rounded-xl flex items-center justify-center text-gray-500 bg-gray-50 border border-gray-200"
          style={{ boxShadow: SHADOW.subtle }}
        >
          <Icon size={22} />
        </div>
        <h2 className="mt-5 text-lg font-semibold tracking-tight text-gray-900">
          {title}
        </h2>
        <p className="mt-2 text-sm text-gray-500 leading-relaxed">{blurb}</p>
        <div className="mt-5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider text-gray-500 bg-gray-50 border border-gray-200">
          <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
          Coming soon
        </div>
      </div>
    </div>
  );
}
