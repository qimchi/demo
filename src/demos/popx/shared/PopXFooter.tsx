import { PopXLogo } from "./PopXBrand";

// Marquee strip of faded POPX logomarks — matches the real PopX site's
// footer band. Decorative, no animation (we want the demo calm).
export function PopXFooter() {
  return (
    <footer
      aria-hidden
      className="border-t border-gray-200 bg-white py-4 px-6 overflow-hidden"
    >
      <div className="flex items-center gap-10 opacity-30 justify-around flex-wrap">
        {Array.from({ length: 10 }).map((_, i) => (
          <span key={i} className="flex-shrink-0">
            <PopXLogo size={20} />
          </span>
        ))}
      </div>
    </footer>
  );
}
