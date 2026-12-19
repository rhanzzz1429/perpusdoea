import { KioskLockButton } from "@/components/kiosk/KioskLockButton";
import { PeminjamanFlow } from "@/components/kiosk/PeminjamanFlow";

export default function PeminjamanPage() {
  return (
    <>
      <KioskLockButton position="left" />
      <PeminjamanFlow />
    </>
  );
}
