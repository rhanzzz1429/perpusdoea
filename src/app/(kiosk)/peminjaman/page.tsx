"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { KioskLockButton } from "@/components/kiosk/KioskLockButton";
import { PeminjamanFlow } from "@/components/kiosk/PeminjamanFlow";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

function getKioskAuth() {
  return sessionStorage.getItem("kiosk_auth") === "true";
}

export default function PeminjamanPage() {
  const router = useRouter();
  const authorized = useSyncExternalStore(subscribe, getKioskAuth, () => false);

  useEffect(() => {
    if (!getKioskAuth()) router.replace("/kiosk-login");
  }, [router]);

  if (!authorized) return null;
  return (
    <>
      <KioskLockButton position="left" />
      <PeminjamanFlow />
    </>
  );
}
