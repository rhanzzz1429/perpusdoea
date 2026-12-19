"use client";

import { LockKeyhole } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function KioskLockButton({ position = "right" }: { position?: "left" | "right" }) {
  const router = useRouter();

  function lockKiosk() {
    sessionStorage.clear();
    router.replace("/kiosk-login");
  }

  return (
    <Button
      aria-label="Kunci Layar"
      className={`fixed ${position === "left" ? "left-4" : "right-4"} top-4 z-50 size-9 rounded-full border border-white/30 bg-indigo-950/70 p-0 text-white hover:bg-indigo-900`}
      onClick={lockKiosk}
      size="icon"
      title="Kunci Layar"
      variant="outline"
    >
      <LockKeyhole aria-hidden="true" className="size-4" />
      <span className="sr-only">Kunci Layar</span>
    </Button>
  );
}
