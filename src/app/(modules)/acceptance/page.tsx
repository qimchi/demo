import { ComingSoon } from "@/demos/placeholders/ComingSoon";
import { AcceptanceIcon } from "@/components/icons";

export default function AcceptancePage() {
  return (
    <ComingSoon
      title="Stablecoin Acceptance"
      blurb="A walkthrough of how merchants accept stablecoins inside existing checkout flows — coming next. Click the back arrow on the left rail to return to the hub."
      Icon={AcceptanceIcon}
    />
  );
}
