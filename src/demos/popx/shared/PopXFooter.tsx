import { D } from "@/lib/tokens";
import { PopXLogo } from "./PopXBrand";

// Slim storefront footer — a single near-black PopX logomark on the left and a
// calm mono nav row on the right, sitting on the light canvas above a hairline.
const FOOTER_NAV = ["Series", "Stores", "Marketplace", "FAQ"];

export function PopXFooter() {
  return (
    <footer
      className="px-6 py-5"
      style={{ background: D.bg, borderTop: `1px solid ${D.line}` }}
    >
      <div className="mx-auto max-w-[1180px] flex items-center justify-between gap-4 flex-wrap">
        <PopXLogo size={20} />
        <nav
          className="flex items-center gap-2.5 font-mono text-[11px]"
          style={{ color: D.faint }}
        >
          {FOOTER_NAV.map((label, i) => (
            <span key={label} className="inline-flex items-center gap-2.5">
              {i > 0 && (
                <span aria-hidden style={{ color: D.line }}>
                  ·
                </span>
              )}
              <a className="cursor-pointer transition-opacity hover:opacity-70">
                {label}
              </a>
            </span>
          ))}
        </nav>
      </div>
    </footer>
  );
}
