// Centralized SVG icon set. Stroked, 24-grid, currentColor.
// Sized 1em by default — control size via `style.fontSize` or className.

type IconProps = React.SVGProps<SVGSVGElement> & { size?: number };

const baseProps = (size?: number, className?: string): React.SVGProps<SVGSVGElement> => ({
  fill: "none",
  viewBox: "0 0 24 24",
  strokeWidth: 1.6,
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  width: size ?? 16,
  height: size ?? 16,
  className: className ?? "",
});

export function HomeIcon({ size, className, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <path d="M3.5 10.5L12 4l8.5 6.5V19a1.5 1.5 0 01-1.5 1.5h-3.5v-5h-7v5H5A1.5 1.5 0 013.5 19v-8.5z" />
    </svg>
  );
}

export function DepositIcon({ size, className, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <path d="M12 3v12m0 0l-4-4m4 4l4-4" />
      <path d="M4 17v3.5h16V17" />
    </svg>
  );
}

export function QrIcon({ size, className, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <rect x="3.5" y="3.5" width="6" height="6" rx="1" />
      <rect x="14.5" y="3.5" width="6" height="6" rx="1" />
      <rect x="3.5" y="14.5" width="6" height="6" rx="1" />
      <path d="M14.5 14.5h2.5v2.5M20.5 14.5v6h-3.5M14.5 20.5h0" />
    </svg>
  );
}

export function SplitIcon({ size, className, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <path d="M4 12h6l4-5h6M4 12h6l4 5h6" />
      <circle cx="20" cy="7" r="1.5" />
      <circle cx="20" cy="12" r="1.5" />
      <circle cx="20" cy="17" r="1.5" />
      <circle cx="4" cy="12" r="1.5" />
    </svg>
  );
}

export function RefundIcon({ size, className, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <path d="M4.5 11a7.5 7.5 0 0113.7-4.2" />
      <path d="M19.5 13a7.5 7.5 0 01-13.7 4.2" />
      <path d="M14 6.5h4.5V2M10 17.5H5.5V22" />
    </svg>
  );
}

export function WebhookIcon({ size, className, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <circle cx="8" cy="8" r="2.5" />
      <circle cx="17" cy="17" r="2.5" />
      <circle cx="17" cy="6" r="2.5" />
      <path d="M9.6 9.8L7 15l3 .5M14.5 7l3.5 8M14 17h-5" />
    </svg>
  );
}

export function CheckIcon({ size, className, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <path d="M5 12.5l4 4L19 7" />
    </svg>
  );
}

export function CopyIcon({ size, className, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
      <path d="M5.5 15.5h-.5a1 1 0 01-1-1V5a1 1 0 011-1h9.5a1 1 0 011 1v.5" />
    </svg>
  );
}

export function RestartIcon({ size, className, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5" />
      <path d="M4 4v4.5h4.5" />
    </svg>
  );
}

export function ChevronDownIcon({ size, className, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export function ChevronRightIcon({ size, className, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

export function CloseIcon({ size, className, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <path d="M5 5l14 14M19 5L5 19" />
    </svg>
  );
}

export function MenuIcon({ size, className, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

export function DashboardIcon({ size, className, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <rect x="3.5" y="3.5" width="7" height="9" rx="1.2" />
      <rect x="13.5" y="3.5" width="7" height="5" rx="1.2" />
      <rect x="3.5" y="15.5" width="7" height="5" rx="1.2" />
      <rect x="13.5" y="11.5" width="7" height="9" rx="1.2" />
    </svg>
  );
}

export function CheckoutIcon({ size, className, ...rest }: IconProps) {
  // Receipt-with-cart-corner — reads as "checkout" without being literal QR.
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <path d="M5 3.5h11v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L5 20.5v-17z" />
      <path d="M8 8h5M8 11.5h5M8 15h3" />
    </svg>
  );
}

export function AcceptanceIcon({ size, className, ...rest }: IconProps) {
  // Stylized credit card.
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <rect x="2.5" y="5.5" width="19" height="13" rx="2" />
      <path d="M2.5 9.5h19M6 14.5h3M11 14.5h2" />
    </svg>
  );
}

export function WidgetsIcon({ size, className, ...rest }: IconProps) {
  // Building blocks — reads as "components/SDK".
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.2" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.2" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.2" />
      <path d="M14 17.5h7M17.5 14v7" />
    </svg>
  );
}

export function ShopIcon({ size, className, ...rest }: IconProps) {
  // Storefront + awning. Reads as an online shop.
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <path d="M3.5 8.5L5 4.5h14L20.5 8.5" />
      <path d="M3.5 8.5h17v11.5H3.5z" />
      <path d="M9 8.5v3.5a3 3 0 006 0V8.5" />
    </svg>
  );
}

export function PosIcon({ size, className, ...rest }: IconProps) {
  // Register/POS terminal — screen + keypad.
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <rect x="4" y="3.5" width="16" height="13" rx="1.5" />
      <path d="M7.5 6.5h9M7.5 9.5h5" />
      <rect x="4" y="16.5" width="16" height="4" rx="1.5" />
      <circle cx="8" cy="18.5" r="0.4" fill="currentColor" />
      <circle cx="11" cy="18.5" r="0.4" fill="currentColor" />
      <circle cx="14" cy="18.5" r="0.4" fill="currentColor" />
      <circle cx="17" cy="18.5" r="0.4" fill="currentColor" />
    </svg>
  );
}

export function HubIcon({ size, className, ...rest }: IconProps) {
  // Compact 4-dot grid — visual shorthand for "all demos".
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.2" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.2" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.2" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.2" />
    </svg>
  );
}

export function ArrowLeftIcon({ size, className, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <path d="M15 6l-6 6 6 6" />
    </svg>
  );
}

export function ArrowRightIcon({ size, className, ...rest }: IconProps) {
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

export function TapIcon({ size, className, ...rest }: IconProps) {
  // Contactless card + radiating waves — reads as "tap to pay".
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <rect x="2.5" y="6" width="12" height="12" rx="2.2" />
      <path d="M2.5 10h12" />
      <path d="M17.5 8.5a5 5 0 010 7M20 6a8.5 8.5 0 010 12" />
    </svg>
  );
}

export function StableyardStar({
  size = 20,
  className,
  color = "#0A0B0E",
}: {
  size?: number;
  className?: string;
  color?: string;
}) {
  // 4-point sparkle used as the "Pay" brand glyph on payment surfaces.
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden
    >
      <rect width="24" height="24" rx="7" fill={color} />
      <path
        d="M12 5.2c.35 2.9 1.9 4.45 4.8 4.8-2.9.35-4.45 1.9-4.8 4.8-.35-2.9-1.9-4.45-4.8-4.8 2.9-.35 4.45-1.9 4.8-4.8z"
        fill="#fff"
      />
    </svg>
  );
}

export function StableyardMark({ size = 20 }: { size?: number }) {
  // The real Stableyard brand mark (notched-chip logo).
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/logoblack.png"
      width={size}
      height={size}
      alt="Stableyard"
      style={{ display: "block", objectFit: "contain" }}
    />
  );
}
