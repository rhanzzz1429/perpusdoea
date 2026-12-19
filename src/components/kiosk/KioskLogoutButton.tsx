"use client";

import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function KioskLogoutButton() {
  function logout() {
    sessionStorage.removeItem("kiosk_student");
    window.location.href = "/";
  }

  return (
    <Button
      aria-label="Keluar"
      className="absolute right-4 top-4 z-50 size-10 rounded-full border border-white/30 bg-black/50 p-0 text-white hover:bg-black/70"
      onClick={logout}
      size="icon"
      title="Keluar"
      type="button"
    >
      <LogOut aria-hidden="true" className="size-4" />
    </Button>
  );
}
